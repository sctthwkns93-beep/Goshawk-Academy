// The three questions at the end of a trip (approved by Scott, 29 Dec 2026; project doc
// app/geography-amazon-questions.md). Each topic has an explorer's note, a first question, and a fresh one
// for after the note. The first answer is the right one: the screen shuffles them.
import { SAHARA } from './trip-quiz-sahara.js';

const topic = (id, note, first, second) => ({ id, note, asks: [first, second].map(([ask, ...answers]) => ({ ask, answers })) });

const AMAZON = {
  y2: [
    topic('where', 'The Amazon rainforest is in South America. South America is a continent, which is a very big area of land.',
      ['Which continent is the Amazon rainforest in?', 'South America', 'Africa', 'Europe'],
      ['What is South America?', 'A continent', 'An ocean', 'A town']),
    topic('weather', 'The Amazon is hot and rainy all year. It has no snowy winter.',
      ['What is the weather like in the Amazon?', 'Hot and rainy', 'Cold and snowy', 'Hot and dry'],
      ['How often does it snow in the Amazon rainforest?', 'It does not snow', 'Every winter', 'Every week']),
    topic('river', 'A very big river runs through the rainforest. It is called the Amazon. It flows into the Atlantic Ocean.',
      ['What is the big river in this rainforest called?', 'The Amazon', 'The Thames', 'The Nile'],
      ['Where does the river flow to?', 'The Atlantic Ocean', 'A desert', 'The North Pole']),
    topic('equator', 'The equator is a line we draw around the middle of the Earth. Places near it are hot. The Amazon is near it.',
      ['The Amazon is near which line?', 'The equator', 'The finish line', 'The North Pole'],
      ['What are places near the equator like?', 'Hot', 'Freezing', 'Icy']),
    topic('canopy', 'The tops of the trees make a thick roof of leaves called the canopy. Many animals live up there.',
      ['What is the roof of leaves called?', 'The canopy', 'The carpet', 'The cellar'],
      ['Where do many rainforest animals live?', 'High up in the trees', 'Under the snow', 'In the sand']),
    topic('floor', 'Not much sunlight reaches the ground, because the leaves above block it. So the forest floor is dark.',
      ['Why is the forest floor dark?', 'Leaves block the sun', 'It is always night', 'Someone painted it'],
      ['What is the ground in a rainforest like?', 'Shady', 'Very sunny', 'Covered in ice']),
  ],
  y34: [
    topic('countries', 'The Amazon rainforest spreads across several countries in South America. The biggest part is in Brazil.',
      ['Which country has most of the Amazon rainforest?', 'Brazil', 'Spain', 'Egypt'],
      ['The Amazon rainforest is found in:', 'Several countries', 'Only one country', 'No country']),
    topic('journey', 'The River Amazon starts high in the Andes mountains and flows east to the Atlantic Ocean.',
      ['Where does the River Amazon start?', 'In the Andes mountains', 'In the Alps', 'In the Atlantic Ocean'],
      ['Which way does the river mainly flow?', 'East', 'West', 'North']),
    topic('layers', 'A rainforest has four layers. From the top: emergent, canopy, understorey and forest floor. The tallest trees poke out in the emergent layer.',
      ['Which is the highest layer?', 'Emergent', 'Canopy', 'Understorey'],
      ['Which layer is just above the forest floor?', 'Understorey', 'Emergent', 'Canopy']),
    topic('climate', 'The Amazon has a tropical climate. It is warm and very wet all year. Climate means the usual weather over many years.',
      ['What kind of climate does the Amazon have?', 'Tropical', 'Polar', 'Desert'],
      ['What does climate mean?', 'The usual weather over many years', 'Today\'s weather', 'The height of the land']),
    topic('tributaries', 'A smaller river that joins a bigger one is called a tributary. The Amazon has more than a thousand of them.',
      ['What is a smaller river that joins a bigger one called?', 'A tributary', 'A source', 'A mouth'],
      ['About how many tributaries does the Amazon have?', 'More than a thousand', 'About five', 'None']),
    topic('people', 'Many Indigenous peoples live in the Amazon. Their families have lived there for thousands of years and they know the forest very well.',
      ['Who has lived in the Amazon for thousands of years?', 'Indigenous peoples', 'Nobody', 'Vikings'],
      ['What do Indigenous peoples of the Amazon know very well?', 'The forest', 'Snowy mountains', 'The desert']),
  ],
  y56: [
    topic('biomes', 'A biome is a large area with its own climate, plants and animals. The Amazon is part of the tropical rainforest biome.',
      ['Which biome is the Amazon part of?', 'Tropical rainforest', 'Tundra', 'Savannah'],
      ['What is a biome?', 'A large area with its own climate and living things', 'A kind of map', 'A river mouth']),
    topic('tropics', 'The tropics lie between the Tropic of Cancer and the Tropic of Capricorn. The equator runs through the middle and through the Amazon.',
      ['Which two lines mark the edges of the tropics?', 'Cancer and Capricorn', 'The Arctic and Antarctic Circles', 'The equator and the Prime Meridian'],
      ['Which line of latitude is at 0 degrees and crosses the Amazon?', 'The equator', 'The Tropic of Cancer', 'The Arctic Circle']),
    topic('water', 'The Amazon carries more water than any other river. Trees also release water into the air, which helps to make more rain.',
      ['What is special about the River Amazon?', 'It carries more water than any other', 'It never reaches the sea', 'It is frozen for half the year'],
      ['How do the trees help to make rain?', 'They release water into the air', 'They block the wind', 'They heat the river']),
    topic('clearing', 'Deforestation means clearing forest. In the Amazon, the biggest cause is making land for cattle.',
      ['What is deforestation?', 'Clearing forest', 'Planting forest', 'Flooding forest'],
      ['What is the biggest cause of it in the Amazon?', 'Land for cattle', 'Building airports', 'Ice and snow']),
    topic('matters', 'Trees take in carbon dioxide and store carbon. Keeping the forest helps to slow climate change.',
      ['Which gas do trees take in from the air to make food?', 'Carbon dioxide', 'Helium', 'Hydrogen'],
      ['How does keeping the rainforest help?', 'It helps slow climate change', 'It makes the sea freeze', 'It stops all rain']),
    topic('hemispheres', 'The equator splits the Earth into the Northern and Southern Hemispheres. Most of the Amazon rainforest is south of it.',
      ['Which hemisphere is most of the Amazon rainforest in?', 'Southern', 'Northern', 'Neither'],
      ['What splits the Northern and Southern Hemispheres?', 'The equator', 'The Prime Meridian', 'The Andes']),
  ],
};
export const TRIP_QUIZ = { amazon: AMAZON, sahara: SAHARA };
export const QUIZ_ASKS = 3; // questions at the mission, each on a different topic
export const QUIZ_PASS = 2; // right answers needed to plant the flag (Scott)

// A trip's topics, each with its own id for a recording later (amz.quiz.y2.river.note, .q1, .q2).
export function quizTopics(place, year, random = Math.random) {
  const group = Number(year) <= 2 ? 'y2' : Number(year) <= 4 ? 'y34' : 'y56';
  const left = [...TRIP_QUIZ[place][group]];
  return Array.from({ length: QUIZ_ASKS }, () => left.splice(Math.floor(random() * left.length), 1)[0])
    .map((t) => ({ ...t, key: `${place === 'amazon' ? 'amz' : place}.quiz.${group}.${t.id}` }));
}
