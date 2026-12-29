// The Sahara trip's words (project doc app/geography-sahara.md). It plays just as the Amazon does, so anything not
// given here is said as it is there (js/content/amazon.js).
import { TRIP_WORDS as AMAZON_WORDS, CLUE_PHOTOS } from './amazon.js';

export const MISSIONS = {
  oasis: {
    name: 'Find the hidden oasis',
    start: 'Somewhere in this dry desert there is a pool of water, with a palm tree beside it.',
    found: ['You found the hidden oasis!', 'Cool, clear water in the middle of the desert. What a welcome sight!'],
  },
  paintings: {
    name: 'Find the ancient rock paintings',
    start: 'Thousands of years ago, people painted animals on a rock somewhere near here.',
    found: ['You found the rock paintings!', 'Giraffes and cattle! They could live here when the Sahara was green.'],
  },
  whale: {
    name: 'Find the whale skeleton',
    start: 'A whale, in a desert? Its bones are lying somewhere in the sand.',
    found: ['You found the whale skeleton!', 'Millions of years ago, there was sea here.'],
  },
};

// The animals (approved by Scott, 29 Dec 2026). What each part means is in js/content/amazon.js.
export const ANIMALS = {
  camel: { name: 'Dromedary camel', shy: 0.6, every: [4, 7], home: 'ground' },
  fennec: { name: 'Fennec fox', shy: 1.1, every: [3, 6], home: 'ground', hops: 9 },
  jerboa: { name: 'Jerboa', shy: 1.1, every: [2.5, 5], home: 'ground', hops: 12 },
  gazelle: { name: 'Dorcas gazelle', shy: 1.2, every: [3.5, 6], home: 'ground', hops: 12 },
  addax: { name: 'Addax', shy: 0.8, every: [4, 7], home: 'ground' },
  lizard: { name: 'Spiny-tailed lizard', shy: 0.9, every: [3.5, 6.5], home: 'ground' },
  sandcat: { name: 'Sand cat', shy: 1, every: [3.5, 6.5], home: 'ground' },
  cheetah: { name: 'Saharan cheetah', shy: 1.3, every: [5, 8], home: 'far', rare: true },
};
// Five facts for each animal, one with each photo in turn. Checked against reliable sources (list: app/geography-sahara.md).
export const ANIMAL_FACTS = {
  camel: [
    'A camel\'s hump is full of fat, not water. It is a store of energy.',
    'Two rows of long eyelashes keep sand out of a camel\'s eyes.',
    'A camel can shut its nostrils when the sand is blowing.',
    'A thirsty camel can drink more than 100 litres of water in one go.',
    'A dromedary has one hump. A Bactrian camel has two.',
  ],
  fennec: [
    'The fennec is the smallest fox in the world.',
    'Its huge ears let heat out, which helps it to stay cool.',
    'It can hear small creatures moving under the sand.',
    'Thick fur under its feet protects them from hot sand.',
    'Fennecs mostly come out at night. You were lucky to see one in the day!',
  ],
  jerboa: [
    'A jerboa hops on its back legs, like a tiny kangaroo.',
    'It uses its long tail to balance.',
    'Jerboas do not need to drink. They get their water from their food.',
    'Some jerboas can leap up to 3 metres in one bound.',
    'Jerboas sleep in burrows by day and look for food at night. This one is up late!',
  ],
  gazelle: [
    'The Dorcas gazelle is one of the smallest gazelles.',
    'It gets most of its water from the plants it eats.',
    'Both males and females have horns with rings on them.',
    'A gazelle may bounce high on stiff legs when it spots danger.',
    'It can stand up on its back legs to reach leaves on a tree.',
  ],
  addax: [
    'The addax is one of the rarest antelopes. Very few are left in the wild.',
    'Its coat is white in summer and turns greyish brown in winter.',
    'Wide, flat hooves stop it sinking into the sand.',
    'Both males and females have long, twisting horns.',
    'A pale coat reflects the sunshine, so the addax stays cooler.',
  ],
  lizard: [
    'This lizard swings its spiky tail to scare enemies away.',
    'It is darker when it is cold, and turns paler as it warms up.',
    'Spiny-tailed lizards eat mostly plants.',
    'It gets rid of extra salt through its nose.',
    'It hides in a burrow and can block the way in with its tail.',
  ],
  sandcat: [
    'The sand cat is the only cat that lives just in deserts.',
    'Fur under its paws protects them from the hot sand.',
    'It can go for weeks without a drink. It gets water from its food.',
    'A sand cat can hear animals moving under the ground.',
    'Sand cats dig burrows to escape the heat and the cold.',
  ],
  cheetah: [
    'Scientists think there are fewer than 250 Saharan cheetahs left.',
    'Its coat is paler than the coats of other cheetahs.',
    'It is more active at night than other cheetahs, because the days are so hot.',
    'Saharan cheetahs live far apart, as food is hard to find in the desert.',
    'Scientists leave hidden cameras in the desert to learn about them.',
  ],
};
// Facts about the things a child walks past, once a trip each.
export const SCENERY_FACTS = {
  dunes: { title: 'Sand dunes', facts: [
    'Only about a quarter of the Sahara is sand. Most of it is rock and stones.',
    'Some of the Sahara\'s dunes are about 180 metres high.',
    'The name Sahara comes from an Arabic word for desert.',
    'The wind builds sand dunes, and slowly moves them along.',
  ] },
  scorpions: { title: 'Scorpions', facts: [
    'Scorpions are not insects. They have eight legs, like spiders.',
    'Scorpions glow under ultraviolet light.',
    'Baby scorpions ride on their mother\'s back.',
    'A scorpion holds its food in its pincers. The sting is at the end of its tail.',
  ] },
  palm: { title: 'Date palm', facts: [
    'Dates are the sweet fruit of the date palm. They grow in big bunches.',
    'A date palm can grow more than 20 metres tall.',
    'People weave date palm leaves into baskets and mats.',
    'Only female date palms grow dates.',
  ] },
  oasis: { title: 'An oasis', facts: [
    'The water in many oases comes up from deep underground.',
    'People have stopped at oases for thousands of years, to rest and find water.',
    'Farmers grow date palms at oases, with other crops in their shade.',
  ] },
  paintings: { title: 'Rock paintings', facts: [
    'Thousands of years ago, the Sahara was green, with lakes and rivers.',
    'There are thousands of rock pictures at Tassili n\'Ajjer in Algeria.',
    'Many Sahara rock pictures show cattle. It is far too dry for them there now.',
  ] },
  whale: { title: 'Desert whales', facts: [
    'More than 400 whale skeletons have been found at Whale Valley in Egypt.',
    'About 40 million years ago, a warm sea covered this part of the Sahara.',
    'These ancient whales had tiny back legs. Their ancestors walked on land.',
  ] },
};
// Where each of those is noticed: near a picture, near the mission, or where the trip starts. tiles: how near.
export const SCENES = [
  { topic: 'oasis', mission: true, tiles: 7 }, { topic: 'paintings', mission: true, tiles: 6 }, { topic: 'whale', mission: true, tiles: 6 },
  { topic: 'scorpions', props: ['sah_skull'], tiles: 5 }, { topic: 'palm', props: ['sah_palm', 'sah_palms'], tiles: 5 }, { topic: 'dunes', start: true, tiles: 5 },
];

export const TRIP_WORDS = {
  ...AMAZON_WORDS,
  steps: (mission) => [`Take ${CLUE_PHOTOS} photos of animals to get your clue.`, 'Dig up a rope ladder and climb the ridge. The places to climb are the orange crosses on your map.', `${mission}, then answer 3 questions.`],
  mended: 'The ladder is up. Over you go!',
  spots: { ride: ['Go home in the truck', 'Truck'], cross: ['Climb the ridge', 'Too steep!'], stone: ['Read the old map', 'Old map'] },
  needRope: ['It is too steep to climb!', 'You need a rope ladder. One is buried near the old map, the yellow spot on your map.'],
  rope: ['You dug up a rope ladder!', 'Take it to one of the places to climb.'],
  map: 'Map of the desert',
  noWay: 'Could not open the way to the desert. Check the internet connection and try again.',
  done: ['Mission complete!', 'Your flag is flying over the Sahara.'],
  canoe: ['Your truck', 'Drive back to the Old Geography Room? The desert will be different next time you come.'],
  out: ['You have run out of supplies', 'You drive safely home for a rest and some dinner. A new trip is ready whenever you are.'],
  mud: 'Your feet sink! The soft sand slows you down.',
  mudHelped: 'Your walking boots are great in soft sand!',
  ants: 'Ouch! You got too close to the scorpions. You lost a supply.',
  antsSaved: 'Scorpions! Your first aid kit saved your supply.',
  wait: 'Scorpions! Wait for a gap, then tap again.',
  rain: 'A sandstorm! Sand in your eyes slows you down.',
  rainHelped: 'A sandstorm! Your headscarf keeps the sand out.',
};
