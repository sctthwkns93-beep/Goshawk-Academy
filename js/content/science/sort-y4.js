// Sort it sets for Year 4 (see js/content/science/sort.js for the line format and the rules).
// One line per item: word|group key|reason. Replace lines in place, never insert or reorder.

export const SORT_Y4 = [
  // ---- Living things ----
  {
    id: 'y4.living.vert', year: 4, unit: 'living',
    title: 'Vertebrate or invertebrate?',
    groups: [{ key: 'vert', name: 'Vertebrate' }, { key: 'invert', name: 'Invertebrate' }],
    data: `
dog|vert|A dog has a backbone, so it is a vertebrate.
robin|vert|A robin has a backbone, so it is a vertebrate.
goldfish|vert|A goldfish has a backbone, so it is a vertebrate.
frog|vert|A frog has a backbone, so it is a vertebrate.
snake|vert|A snake has a backbone, so it is a vertebrate.
horse|vert|A horse has a backbone, so it is a vertebrate.
penguin|vert|A penguin has a backbone, so it is a vertebrate.
spider|invert|A spider has no backbone, so it is an invertebrate.
snail|invert|A snail has no backbone, so it is an invertebrate.
earthworm|invert|An earthworm has no backbone, so it is an invertebrate.
butterfly|invert|A butterfly has no backbone, so it is an invertebrate.
ant|invert|An ant has no backbone, so it is an invertebrate.
slug|invert|A slug has no backbone, so it is an invertebrate.
bee|invert|A bee has no backbone, so it is an invertebrate.
jellyfish|invert|A jellyfish has no backbone, so it is an invertebrate.
`,
  },
  {
    id: 'y4.living.vclass', year: 4, unit: 'living',
    title: 'Bird, fish or mammal?',
    groups: [{ key: 'bird', name: 'Bird' }, { key: 'fish', name: 'Fish' }, { key: 'mammal', name: 'Mammal' }],
    data: `
robin|bird|A robin has feathers and a beak, so it is a bird.
penguin|bird|A penguin has feathers and lays eggs, so it is a bird, even though it cannot fly.
owl|bird|An owl has feathers and a beak, so it is a bird.
eagle|bird|An eagle has feathers and a beak, so it is a bird.
duck|bird|A duck has feathers and a beak, so it is a bird.
salmon|fish|A salmon has gills and fins, so it is a fish.
goldfish|fish|A goldfish has gills and fins, so it is a fish.
shark|fish|A shark has gills and fins, so it is a fish.
trout|fish|A trout has gills and fins, so it is a fish.
cod|fish|A cod has gills and fins, so it is a fish.
dog|mammal|A dog has fur and feeds its babies milk, so it is a mammal.
whale|mammal|A whale breathes air and feeds its babies milk, so it is a mammal, not a fish.
bat|mammal|A bat has fur and feeds its babies milk, so it is a mammal, even though it flies.
dolphin|mammal|A dolphin breathes air and feeds its babies milk, so it is a mammal, not a fish.
horse|mammal|A horse has hair and feeds its babies milk, so it is a mammal.
rabbit|mammal|A rabbit has fur and feeds its babies milk, so it is a mammal.
`,
  },

  // ---- Animals, including humans ----
  {
    id: 'y4.animals.diet', year: 4, unit: 'animals',
    title: 'Herbivore, carnivore or omnivore?',
    groups: [{ key: 'herb', name: 'Herbivore' }, { key: 'carn', name: 'Carnivore' }, { key: 'omni', name: 'Omnivore' }],
    data: `
cow|herb|A cow eats only plants, so it is a herbivore.
rabbit|herb|A rabbit eats only plants, so it is a herbivore.
sheep|herb|A sheep eats only plants, so it is a herbivore.
horse|herb|A horse eats only plants, so it is a herbivore.
deer|herb|A deer eats only plants, so it is a herbivore.
giraffe|herb|A giraffe eats only plants, so it is a herbivore.
lion|carn|A lion eats only meat, so it is a carnivore.
shark|carn|A shark eats only meat, so it is a carnivore.
wolf|carn|A wolf eats only meat, so it is a carnivore.
eagle|carn|An eagle eats only meat, so it is a carnivore.
crocodile|carn|A crocodile eats only meat, so it is a carnivore.
tiger|carn|A tiger eats only meat, so it is a carnivore.
human|omni|Humans eat both plants and meat, so we are omnivores.
brown bear|omni|A brown bear eats both plants and meat, so it is an omnivore.
pig|omni|A pig eats both plants and meat, so it is an omnivore.
chicken|omni|A chicken eats both plants and small animals such as insects, so it is an omnivore.
rat|omni|A rat eats both plants and meat, so it is an omnivore.
`,
  },
  {
    id: 'y4.animals.teeth', year: 4, unit: 'animals',
    title: 'Which tooth does the job?',
    groups: [{ key: 'inc', name: 'Incisor' }, { key: 'can', name: 'Canine' }, { key: 'mol', name: 'Molar' }],
    data: `
biting into an apple|inc|Incisors are flat and sharp, so they bite and cut food.
nibbling a carrot|inc|Incisors are flat and sharp, so they bite and cut food.
biting a piece off a sandwich|inc|Incisors are flat and sharp, so they bite and cut food.
cutting a bite off a pear|inc|Incisors are flat and sharp, so they bite and cut food.
biting the top off a breadstick|inc|Incisors are flat and sharp, so they bite and cut food.
tearing meat|can|Canines are pointed, so they grip and tear food.
ripping a chicken leg|can|Canines are pointed, so they grip and tear food.
pulling meat off a bone|can|Canines are pointed, so they grip and tear food.
tearing a piece of steak|can|Canines are pointed, so they grip and tear food.
grinding up cereal|mol|Molars are big and flat, so they grind and crush food.
crushing nuts|mol|Molars are big and flat, so they grind and crush food.
mashing up pasta|mol|Molars are big and flat, so they grind and crush food.
grinding bread|mol|Molars are big and flat, so they grind and crush food.
mashing up potato|mol|Molars are big and flat, so they grind and crush food.
`,
  },
  {
    id: 'y4.animals.chain', year: 4, unit: 'animals',
    title: 'Producer or consumer?',
    groups: [{ key: 'prod', name: 'Producer' }, { key: 'cons', name: 'Consumer' }],
    data: `
grass|prod|Grass makes its own food using sunlight, so it is a producer.
oak tree|prod|An oak tree makes its own food using sunlight, so it is a producer.
algae|prod|Algae make their own food using sunlight, so they are producers.
seaweed|prod|Seaweed makes its own food using sunlight, so it is a producer.
wheat|prod|Wheat makes its own food using sunlight, so it is a producer.
daisy|prod|A daisy makes its own food using sunlight, so it is a producer.
rabbit|cons|A rabbit cannot make its own food. It eats plants, so it is a consumer.
fox|cons|A fox cannot make its own food. It eats other animals, so it is a consumer.
owl|cons|An owl cannot make its own food. It eats other animals, so it is a consumer.
caterpillar|cons|A caterpillar cannot make its own food. It eats leaves, so it is a consumer.
snail|cons|A snail cannot make its own food. It eats plants, so it is a consumer.
shark|cons|A shark cannot make its own food. It eats other animals, so it is a consumer.
lion|cons|A lion cannot make its own food. It eats other animals, so it is a consumer.
zebra|cons|A zebra cannot make its own food. It eats plants, so it is a consumer.
cow|cons|A cow cannot make its own food. It eats plants, so it is a consumer.
`,
  },

  // ---- States of matter ----
  {
    id: 'y4.states.sgl', year: 4, unit: 'states',
    title: 'Solid, liquid or gas?',
    groups: [{ key: 'solid', name: 'Solid' }, { key: 'liquid', name: 'Liquid' }, { key: 'gas', name: 'Gas' }],
    data: `
ice cube|solid|An ice cube keeps its own shape, so it is a solid.
wooden spoon|solid|A wooden spoon keeps its own shape, so it is a solid.
coin|solid|A coin keeps its own shape, so it is a solid.
brick|solid|A brick keeps its own shape, so it is a solid.
pencil|solid|A pencil keeps its own shape, so it is a solid.
rock|solid|A rock keeps its own shape, so it is a solid.
milk|liquid|Milk flows and takes the shape of its container, so it is a liquid.
orange juice|liquid|Orange juice flows and takes the shape of its container, so it is a liquid.
cooking oil|liquid|Cooking oil flows and takes the shape of its container, so it is a liquid.
honey|liquid|Honey flows slowly, but it still takes the shape of its jar, so it is a liquid.
vinegar|liquid|Vinegar flows and takes the shape of its bottle, so it is a liquid.
air|gas|Air spreads out to fill any space, so it is a gas.
oxygen|gas|Oxygen spreads out to fill any space, so it is a gas.
carbon dioxide|gas|Carbon dioxide makes the bubbles in fizzy drinks. It is a gas.
helium|gas|Helium fills party balloons and spreads out to fill any space, so it is a gas.
water vapour|gas|Water vapour is water as a gas. You cannot see it in the air.
`,
  },
  {
    id: 'y4.states.heat', year: 4, unit: 'states',
    title: 'Heated or cooled?',
    groups: [{ key: 'heat', name: 'Heated' }, { key: 'cool', name: 'Cooled' }],
    data: `
ice cream melting in the sun|heat|Heat from the sun melts ice cream, so it is being heated.
chocolate melting in your hand|heat|Heat from your hand melts chocolate, so it is being heated.
butter melting in a hot pan|heat|The hot pan melts the butter, so it is being heated.
water boiling in a kettle|heat|Water has to be heated to boil.
candle wax melting near the flame|heat|The flame heats the wax and melts it.
a puddle drying up on a warm day|heat|Warmth turns the puddle's water into water vapour, so it is being heated.
wet washing drying in the sun|heat|Heat from the sun turns the water in the washing into water vapour.
water freezing into ice|cool|Water freezes when it is cooled enough.
steam turning into drops on a cold window|cool|The cold window cools the steam, so it turns back into liquid water.
melted chocolate setting in the fridge|cool|The cold fridge cools the chocolate, so it turns back into a solid.
dew forming on grass at night|cool|At night the air cools, so water vapour turns into drops of water.
a pond freezing in winter|cool|The pond water is cooled until it freezes.
breath misting on a cold mirror|cool|The cold mirror cools the water vapour in your breath, so it turns into tiny drops.
an ice pop forming in the freezer|cool|The freezer cools the juice until it freezes.
`,
  },
  {
    id: 'y4.states.cycle', year: 4, unit: 'states',
    title: 'Evaporation, condensation or precipitation?',
    groups: [{ key: 'evap', name: 'Evaporation' }, { key: 'cond', name: 'Condensation' }, { key: 'precip', name: 'Precipitation' }],
    data: `
sea water warmed by the Sun|evap|Heat from the Sun turns sea water into water vapour. This is evaporation.
a puddle drying up|evap|The water in a puddle turns into water vapour. This is evaporation.
wet washing drying on a line|evap|The water in the washing turns into water vapour. This is evaporation.
a pond shrinking on a hot day|evap|Water from the pond turns into water vapour. This is evaporation.
clouds forming|cond|Water vapour cools and turns into tiny drops of water. This is condensation.
mist on a bathroom mirror|cond|Water vapour cools on the mirror and turns into tiny drops. This is condensation.
drops on the outside of a cold glass|cond|Water vapour in the air cools on the glass and turns into drops. This is condensation.
dew on the grass|cond|Water vapour cools overnight and turns into drops on the grass. This is condensation.
fog forming|cond|Water vapour near the ground cools and turns into tiny drops. This is condensation.
rain|precip|Rain is water falling from the clouds. This is precipitation.
snow|precip|Snow is frozen water falling from the clouds. This is precipitation.
hail|precip|Hail is balls of ice falling from the clouds. This is precipitation.
sleet|precip|Sleet is a mix of rain and snow falling from the clouds. This is precipitation.
drizzle|precip|Drizzle is very light rain falling from the clouds. This is precipitation.
`,
  },

  // ---- Sound ----
  {
    id: 'y4.sound.pitch', year: 4, unit: 'sound',
    title: 'High or low pitch?',
    groups: [{ key: 'high', name: 'High pitch' }, { key: 'low', name: 'Low pitch' }],
    data: `
whistle|high|A whistle makes a high sound, so it has a high pitch.
mouse squeak|high|A mouse squeak is a high sound, so it has a high pitch.
tweeting bird|high|A tweeting bird makes a high sound, so it has a high pitch.
piccolo|high|A piccolo is a very small flute that plays high notes.
triangle|high|A triangle makes a high ringing sound, so it has a high pitch.
kitten mewing|high|A kitten's mew is a high sound, so it has a high pitch.
short thin guitar string|high|Short, thin strings vibrate quickly, so they make a high pitch.
tuba|low|A tuba is a very big instrument that plays low notes.
bass drum|low|A big drum makes a deep sound, so it has a low pitch.
thunder rumble|low|A rumble of thunder is a deep sound, so it has a low pitch.
foghorn|low|A foghorn makes a deep sound, so it has a low pitch.
lion roar|low|A lion's roar is a deep sound, so it has a low pitch.
double bass|low|A double bass is a very big instrument that plays low notes.
long thick guitar string|low|Long, thick strings vibrate slowly, so they make a low pitch.
`,
  },
  {
    id: 'y4.sound.loud', year: 4, unit: 'sound',
    title: 'Loud or quiet?',
    groups: [{ key: 'loud', name: 'Loud' }, { key: 'quiet', name: 'Quiet' }],
    data: `
fire alarm|loud|A fire alarm has a big vibration, so it is a loud sound.
jet plane taking off|loud|A jet plane has very big vibrations, so it is a loud sound.
thunderclap|loud|A thunderclap has very big vibrations, so it is a loud sound.
drill|loud|A drill has big vibrations, so it is a loud sound.
firework bang|loud|A firework bang has very big vibrations, so it is a loud sound.
siren|loud|A siren has big vibrations, so it is a loud sound.
crowd cheering|loud|A cheering crowd makes big vibrations, so it is a loud sound.
whisper|quiet|A whisper has a small vibration, so it is a quiet sound.
ticking watch|quiet|A watch has a very small vibration, so it is a quiet sound.
purring cat|quiet|A purring cat has a small vibration, so it is a quiet sound.
pin dropping|quiet|A pin dropping has a tiny vibration, so it is a quiet sound.
turning a page|quiet|Turning a page has a tiny vibration, so it is a quiet sound.
mouse tiptoeing|quiet|A tiptoeing mouse has a tiny vibration, so it is a quiet sound.
`,
  },
  {
    id: 'y4.sound.made', year: 4, unit: 'sound',
    title: 'How is the sound made?',
    groups: [{ key: 'strings', name: 'Strings' }, { key: 'drums', name: 'Drums' }, { key: 'blown', name: 'Blown' }],
    data: `
guitar|strings|A guitar makes sound when its strings vibrate.
violin|strings|A violin makes sound when its strings vibrate.
harp|strings|A harp makes sound when its strings vibrate.
cello|strings|A cello makes sound when its strings vibrate.
banjo|strings|A banjo makes sound when its strings vibrate.
snare drum|drums|A snare drum makes sound when the skin on top is hit and vibrates.
bongo drums|drums|Bongo drums make sound when the skin on top is hit and vibrates.
kettle drum|drums|A kettle drum makes sound when the skin on top is hit and vibrates.
djembe|drums|A djembe makes sound when the skin on top is hit and vibrates.
flute|blown|A flute makes sound when the air inside it vibrates.
recorder|blown|A recorder makes sound when the air inside it vibrates.
trumpet|blown|A trumpet makes sound when the air inside it vibrates.
clarinet|blown|A clarinet makes sound when the air inside it vibrates.
`,
  },

  // ---- Electricity ----
  {
    id: 'y4.electricity.cond', year: 4, unit: 'electricity',
    title: 'Conductor or insulator?',
    groups: [{ key: 'cond', name: 'Conductor' }, { key: 'ins', name: 'Insulator' }],
    data: `
copper wire|cond|Copper is a metal. Metals let electricity flow through them, so copper is a conductor.
iron nail|cond|Iron is a metal. Metals let electricity flow through them, so iron is a conductor.
steel spoon|cond|Steel is a metal. Metals let electricity flow through them, so steel is a conductor.
aluminium foil|cond|Aluminium is a metal. Metals let electricity flow through them, so aluminium is a conductor.
gold ring|cond|Gold is a metal. Metals let electricity flow through them, so gold is a conductor.
brass key|cond|Brass is a metal. Metals let electricity flow through them, so brass is a conductor.
paper clip|cond|A paper clip is made of metal. Metals let electricity flow through them, so it is a conductor.
plastic ruler|ins|Plastic does not let electricity flow through it, so it is an insulator.
rubber band|ins|Rubber does not let electricity flow through it, so it is an insulator.
wooden spoon|ins|Wood does not let electricity flow through it, so it is an insulator.
glass jar|ins|Glass does not let electricity flow through it, so it is an insulator.
sheet of paper|ins|Paper does not let electricity flow through it, so it is an insulator.
cardboard|ins|Cardboard does not let electricity flow through it, so it is an insulator.
woolly sock|ins|Wool does not let electricity flow through it, so it is an insulator.
plastic comb|ins|Plastic does not let electricity flow through it, so it is an insulator.
`,
  },
  {
    id: 'y4.electricity.power', year: 4, unit: 'electricity',
    title: 'Mains or battery?',
    groups: [{ key: 'mains', name: 'Mains' }, { key: 'battery', name: 'Battery' }],
    data: `
kettle|mains|A kettle needs lots of power, so it plugs into the mains.
toaster|mains|A toaster needs lots of power, so it plugs into the mains.
fridge|mains|A fridge plugs into the mains and stays on all day.
oven|mains|An oven needs lots of power, so it plugs into the mains.
washing machine|mains|A washing machine needs lots of power, so it plugs into the mains.
hairdryer|mains|A hairdryer needs lots of power, so it plugs into the mains.
television|mains|A television plugs into the mains.
torch|battery|A torch is powered by batteries, so you can carry it anywhere.
TV remote control|battery|A TV remote control is powered by batteries.
bicycle lamp|battery|A bicycle lamp is powered by batteries, so it can be fixed to a bike and carried anywhere.
wrist watch|battery|A wrist watch has a tiny battery inside, so it can be worn anywhere.
remote control car|battery|A remote control car is powered by batteries, so it can drive about without a plug.
`,
  },
  {
    id: 'y4.electricity.lights', year: 4, unit: 'electricity',
    title: 'Will the bulb light?',
    groups: [{ key: 'on', name: 'Lights' }, { key: 'off', name: 'Stays off' }],
    data: `
a cell, a bulb and wires in a full loop|on|The circuit is a complete loop with a cell, so electricity can flow and the bulb lights.
a cell, bulb and closed switch|on|A closed switch completes the circuit, so electricity can flow and the bulb lights.
a paper clip across a gap in the wire|on|A paper clip is a metal conductor, so it completes the circuit and the bulb lights.
an iron nail across a gap in the wire|on|An iron nail is a metal conductor, so it completes the circuit and the bulb lights.
a coin across a gap in the wire|on|A coin is a metal conductor, so it completes the circuit and the bulb lights.
two cells and a bulb in a full loop|on|The circuit is a complete loop, so the bulb lights, and it is brighter with two cells.
a cell and bulb with a gap in the wire|off|There is a gap, so the circuit is not complete and the bulb stays off.
a cell, bulb and open switch|off|An open switch leaves a gap in the circuit, so the bulb stays off.
a bulb and wires with no cell|off|There is no cell to push the electricity round, so the bulb stays off.
a plastic ruler across a gap in the wire|off|Plastic is an insulator, so electricity cannot cross the gap and the bulb stays off.
a wooden spoon across a gap in the wire|off|Wood is an insulator, so electricity cannot cross the gap and the bulb stays off.
a wire that has come off the bulb|off|The wire is not touching the bulb, so the circuit is not complete and the bulb stays off.
a rubber band across a gap in the wire|off|Rubber is an insulator, so electricity cannot cross the gap and the bulb stays off.
`,
  },
];
