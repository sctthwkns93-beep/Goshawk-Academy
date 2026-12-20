// Science question of the day: one question a day for the whole family (each child answers it
// once), on the Science board in the Science room. Picked by the date, so every device shows the same
// question on the same day. Pitched around Year 4, from across KS2 Science, so the whole family
// can have a go. Stable ids for recorded audio later. UK spelling, no em dashes.
// To add questions, add to the end of the list (never reorder: the day picks by position).

export const QOTD = [
  ['science.qotd.001', 'Which of these is a liquid at room temperature?', ['ice', 'water', 'steam', 'wood'], 'water', 'Ice is a solid and steam is a gas. Water at room temperature is a liquid.'],
  ['science.qotd.002', 'At what temperature does pure water freeze?', ['0 °C', '10 °C', '50 °C', '100 °C'], '0 °C', 'Pure water freezes at 0 °C and boils at 100 °C.'],
  ['science.qotd.003', 'Which part of a plant takes in water from the soil?', ['the flower', 'the leaves', 'the roots', 'the petals'], 'the roots', 'Roots take in water and hold the plant in the ground. The stem carries the water up the plant.'],
  ['science.qotd.004', 'Which planet is closest to the Sun?', ['Venus', 'Earth', 'Mercury', 'Mars'], 'Mercury', 'Mercury is the first planet from the Sun. Venus is second and Earth is third.'],
  ['science.qotd.005', 'Which of these is a good conductor of electricity?', ['plastic', 'wood', 'copper', 'rubber'], 'copper', 'Metals like copper let electricity flow through them. That is why wires have copper inside.'],
  ['science.qotd.006', 'What do we call an animal that eats only plants?', ['carnivore', 'herbivore', 'omnivore', 'predator'], 'herbivore', 'Herbivores eat plants, carnivores eat meat and omnivores eat both.'],
  ['science.qotd.007', 'How long does it take the Earth to spin round once?', ['1 hour', '1 day', '1 month', '1 year'], '1 day', 'The Earth spins round once in about 24 hours. That gives us day and night.'],
  ['science.qotd.008', 'Which force pulls things down towards the Earth?', ['friction', 'magnetism', 'gravity', 'air resistance'], 'gravity', 'Gravity pulls everything towards the Earth. That is why a dropped ball falls.'],
  ['science.qotd.009', 'What makes a sound?', ['vibrations', 'light', 'magnets', 'shadows'], 'vibrations', 'Sounds are made when something vibrates. The vibrations travel through the air to your ears.'],
  ['science.qotd.010', 'Which teeth are best for biting and cutting food?', ['molars', 'incisors', 'canines', 'premolars'], 'incisors', 'Incisors at the front cut, canines tear and molars at the back grind.'],
  ['science.qotd.011', 'What is it called when water turns into water vapour?', ['condensation', 'evaporation', 'melting', 'freezing'], 'evaporation', 'When water evaporates it changes from a liquid into a gas called water vapour.'],
  ['science.qotd.012', 'Which of these animals is an amphibian?', ['frog', 'snake', 'shark', 'eagle'], 'frog', 'Amphibians, like frogs, start life in water and can live on land as adults.'],
  ['science.qotd.013', 'What do green plants use to make their own food?', ['moonlight', 'sunlight', 'sand', 'salt'], 'sunlight', 'Plants use sunlight, air and water to make food in their leaves.'],
  ['science.qotd.014', 'Which of these is attracted to a magnet?', ['a plastic spoon', 'an iron nail', 'a glass marble', 'a wooden block'], 'an iron nail', 'Magnets attract things made of iron or steel. Plastic, glass and wood are not magnetic.'],
  ['science.qotd.015', 'What shape is the Earth?', ['flat', 'a cube', 'roughly a sphere', 'a cone'], 'roughly a sphere', 'The Earth, the Sun and the Moon are all roughly the shape of a ball, called a sphere.'],
  ['science.qotd.016', 'What does every food chain start with?', ['a predator', 'a green plant', 'an insect', 'a fish'], 'a green plant', 'Food chains start with a green plant, which makes its own food using sunlight.'],
  ['science.qotd.017', 'Which of these changes cannot be undone?', ['melting chocolate', 'freezing water', 'burning wood', 'dissolving sugar'], 'burning wood', 'Burning makes new materials, like ash and smoke, so it is an irreversible change.'],
  ['science.qotd.018', 'Which organ pumps blood around your body?', ['the lungs', 'the heart', 'the stomach', 'the brain'], 'the heart', 'Your heart is a strong muscle that pumps blood all around your body.'],
  ['science.qotd.019', 'About how long does the Moon take to go round the Earth?', ['a day', 'a week', 'a month', 'a year'], 'a month', 'The Moon goes round the Earth about once every 27 days, roughly a month.'],
  ['science.qotd.020', 'Which guitar string makes the highest note?', ['a long, loose string', 'a short, tight string', 'a long, tight string', 'a short, loose string'], 'a short, tight string', 'Shorter and tighter strings vibrate faster, which makes a higher pitch.'],
  ['science.qotd.021', 'Which of these is a mammal?', ['dolphin', 'salmon', 'penguin', 'crocodile'], 'dolphin', 'Dolphins breathe air and feed their babies milk, so they are mammals, even though they live in the sea.'],
  ['science.qotd.022', 'Which material is best for a window?', ['wood', 'glass', 'metal', 'cardboard'], 'glass', 'Glass is transparent, so light can pass through it and you can see out.'],
  ['science.qotd.023', 'What does a switch do in a circuit?', ['makes the bulb brighter', 'opens and closes the circuit', 'stores electricity', 'makes a sound'], 'opens and closes the circuit', 'When a switch is open there is a gap, so the electricity stops. Closing it completes the circuit.'],
  ['science.qotd.024', 'Why do we have day and night?', ['the Sun goes round the Earth', 'the Earth spins', 'the Moon covers the Sun', 'clouds block the Sun'], 'the Earth spins', 'As the Earth spins, your side turns towards the Sun (day) and then away from it (night).'],
  ['science.qotd.025', 'What is it called when pollen moves from one flower to another?', ['germination', 'pollination', 'evaporation', 'digestion'], 'pollination', 'Insects and the wind carry pollen between flowers. This is called pollination, and it helps flowers make seeds.'],
  ['science.qotd.026', 'Which of these is a gas?', ['milk', 'oxygen', 'sand', 'butter'], 'oxygen', 'Oxygen is a gas in the air. We need it to breathe.'],
  ['science.qotd.027', 'A shadow forms when an object...', ['blocks the light', 'reflects the light', 'makes light', 'bends the light'], 'blocks the light', 'Light travels in straight lines. An object that blocks it leaves a dark shadow behind.'],
  ['science.qotd.028', 'Which is the largest planet in our Solar System?', ['Earth', 'Saturn', 'Jupiter', 'Neptune'], 'Jupiter', 'Jupiter is the biggest planet. More than 1,000 Earths could fit inside it.'],
  ['science.qotd.029', 'Where does food go after your mouth?', ['the stomach', 'the oesophagus', 'the small intestine', 'the large intestine'], 'the oesophagus', 'The oesophagus is the tube that carries food from your mouth down to your stomach.'],
  ['science.qotd.030', 'Why does a parachute fall slowly?', ['it is very heavy', 'air resistance pushes up on it', 'gravity stops working', 'it is magnetic'], 'air resistance pushes up on it', 'The big canopy catches lots of air. Air resistance pushes up against gravity and slows it down.'],
  ['science.qotd.031', 'Which of these dissolves in water?', ['sand', 'sugar', 'pebbles', 'plastic'], 'sugar', 'Sugar dissolves and seems to disappear in water. Sand and pebbles just sink to the bottom.'],
  ['science.qotd.032', 'What does a caterpillar turn into?', ['a frog', 'a butterfly or moth', 'a spider', 'a beetle'], 'a butterfly or moth', 'A caterpillar makes a pupa, then changes into a butterfly or moth. This is called metamorphosis.'],
  ['science.qotd.033', 'Which kind of rock forms when lava cools?', ['chalk', 'igneous rock', 'sandstone', 'limestone'], 'igneous rock', 'Igneous rock forms from melted rock that cools and turns solid, like lava from a volcano.'],
  ['science.qotd.034', 'Which of these is a lever?', ['a see-saw', 'a mirror', 'a candle', 'a sponge'], 'a see-saw', 'A see-saw turns on a pivot in the middle. A small push on one end can lift a load on the other.'],
  ['science.qotd.035', 'What can fossils tell us about?', ['tomorrow\'s weather', 'living things from long ago', 'how old the Moon is', 'where to find gold'], 'living things from long ago', 'Fossils are the remains or traces of plants and animals that lived long ago, kept in rock.'],
].map(([id, prompt, options, answer, why]) => ({ id, prompt, options, answer, why }));

// Day number from the calendar date (the same everywhere on that date).
function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// Today's question. The options are turned round by the day too, so the right answer is not
// always in the same place.
export function questionForDay(date = new Date()) {
  const n = dayNumber(date);
  const q = QOTD[n % QOTD.length];
  const turn = n % q.options.length;
  return { ...q, options: [...q.options.slice(turn), ...q.options.slice(0, turn)] };
}
