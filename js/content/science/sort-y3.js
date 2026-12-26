// Sort it sets for Year 3 (see js/content/science/sort.js for the line format and the rules).
// One line per item: word|group key|reason. Replace lines in place, never insert or reorder.
// Every set has at least 12 items so a round of 10 always has a choice.

export const SORT_Y3 = [
  {
    id: 'y3.plants.jobs', year: 3, unit: 'plants',
    title: 'Which part of the plant does this job?',
    groups: [{ key: 'roots', name: 'Roots' }, { key: 'leaves', name: 'Leaves' }, { key: 'flower', name: 'Flower' }],
    data: `
soaks up water|roots|Roots soak up water from the soil.
grips the soil|roots|Roots anchor the plant.
grows down|roots|Most roots grow down into the soil.
gets nutrients|roots|Nutrients come in with the water.
makes food|leaves|Leaves use light to make food.
catches light|leaves|Flat leaves catch light.
takes in gas|leaves|Leaves take in carbon dioxide.
loses water|leaves|Water leaves through the leaves.
makes seeds|flower|Seeds are made in the flower.
makes pollen|flower|Pollen is made in the flower.
draws in bees|flower|Bright petals draw insects.
has petals|flower|Petals are part of the flower.
`,
  },
  {
    id: 'y3.plants.spread', year: 3, unit: 'plants',
    title: 'How are these seeds spread?',
    groups: [{ key: 'wind', name: 'Wind' }, { key: 'animal', name: 'Animals' }, { key: 'water', name: 'Water' }],
    data: `
dandelion|wind|Its seeds have fluffy parachutes.
sycamore|wind|Its winged seeds spin in the air.
thistle|wind|Its light, fluffy seeds blow away.
ash key|wind|The thin wing catches the wind.
burdock burr|animal|Its hooks catch on fur.
blackberry|animal|Birds eat it and drop the seeds.
acorn|animal|Squirrels carry and bury acorns.
cherry|animal|Birds eat it and drop the stone.
rowan berry|animal|Birds eat rowan berries.
coconut|water|It floats to new shores.
water lily seed|water|It drifts on the pond.
alder seed|water|It often floats down streams.
`,
  },
  {
    id: 'y3.animals.food', year: 3, unit: 'animals',
    title: 'Which food group is it?',
    groups: [{ key: 'carb', name: 'Energy' }, { key: 'protein', name: 'Protein' }, { key: 'fruit', name: 'Fruit and veg' }],
    data: `
bread|carb|Bread gives energy.
pasta|carb|Pasta gives energy.
rice|carb|Rice gives energy.
potato|carb|Potatoes are counted as energy food.
chicken|protein|Meat helps growth and repair.
egg|protein|Eggs are rich in protein.
fish|protein|Fish helps the body grow and repair.
lentils|protein|Lentils have lots of protein.
apple|fruit|Apples give vitamins and fibre.
carrot|fruit|Carrots give vitamins and fibre.
broccoli|fruit|Broccoli gives vitamins and fibre.
orange|fruit|Oranges give vitamin C.
`,
  },
  {
    id: 'y3.animals.skeleton', year: 3, unit: 'animals',
    title: 'Where is the skeleton?',
    groups: [{ key: 'in', name: 'Inside' }, { key: 'out', name: 'Outside' }, { key: 'none', name: 'No skeleton' }],
    data: `
human|in|Our bones are inside.
dog|in|A dog has bones inside.
frog|in|A frog has a skeleton inside.
sparrow|in|Birds have bones inside.
salmon|in|A fish has bones inside.
beetle|out|A beetle has a hard outer case.
crab|out|A crab has a hard shell.
spider|out|A spider has a hard outer covering.
ant|out|An ant has a hard outer case.
worm|none|A worm has no bones.
jellyfish|none|A jellyfish is soft all through.
slug|none|A slug has no skeleton.
`,
  },
  {
    id: 'y3.rocks.natural', year: 3, unit: 'rocks',
    title: 'Natural rock or made by people?',
    groups: [{ key: 'natural', name: 'Natural' }, { key: 'made', name: 'Made' }],
    data: `
granite|natural|Granite is dug from the ground.
slate|natural|Slate is a natural rock.
chalk|natural|Chalk is a natural rock.
marble|natural|Marble is a natural rock.
sandstone|natural|Sandstone forms from layers of sand.
basalt|natural|Basalt forms from cooled lava.
pumice|natural|Pumice comes from volcanoes.
limestone|natural|Limestone is a natural rock.
brick|made|Bricks are baked clay.
concrete|made|Concrete is mixed by people.
tarmac|made|Tarmac is made for roads.
pottery|made|People shape and bake pottery.
cement|made|Cement is made in factories.
`,
  },
  {
    id: 'y3.light.source', year: 3, unit: 'light',
    title: 'Light source or not?',
    groups: [{ key: 'yes', name: 'Gives light' }, { key: 'no', name: 'Does not' }],
    data: `
Sun|yes|The Sun makes its own light.
star|yes|Stars make their own light.
candle flame|yes|A flame gives out light.
torch that is on|yes|It gives out light.
lightning|yes|Lightning is a flash of light.
glow-worm|yes|It makes its own glow.
lit lamp|yes|A lit lamp gives out light.
Moon|no|The Moon reflects sunlight.
mirror|no|A mirror only reflects light.
silver spoon|no|It only reflects light.
window|no|Light passes through it.
white paper|no|It only reflects light.
shiny coin|no|It only reflects light.
`,
  },
  {
    id: 'y3.light.through', year: 3, unit: 'light',
    title: 'How much light gets through?',
    groups: [{ key: 'clear', name: 'All' }, { key: 'some', name: 'Some' }, { key: 'none', name: 'None' }],
    data: `
clear window|clear|It is transparent: you can see through it.
clean water|clear|Light passes through clearly.
glasses lens|clear|You see clearly through a lens.
cling film|clear|You can see through it.
tracing paper|some|It is translucent: some light gets through.
frosted glass|some|Shapes look blurry through it.
baking paper|some|Some light gets through.
tissue paper|some|Some light gets through.
brick|none|It is opaque: no light gets through.
wooden door|none|Wood blocks the light.
metal tray|none|Metal blocks the light.
thick book|none|It blocks the light.
`,
  },
  {
    id: 'y3.forces.pushpull', year: 3, unit: 'forces',
    title: 'Is it a push or a pull?',
    groups: [{ key: 'push', name: 'Push' }, { key: 'pull', name: 'Pull' }],
    data: `
kick a ball|push|Your foot pushes the ball away.
press a button|push|Your finger pushes it in.
hit a shuttlecock|push|The racket pushes it away.
shove a door shut|push|It moves away from you.
blow a feather|push|Your breath pushes it.
stamp on a leaf|push|Your foot pushes down.
tug a rope|pull|The rope comes towards you.
open a drawer|pull|The drawer comes towards you.
pull up socks|pull|You draw them up to you.
reel in a fish|pull|The line is drawn towards you.
pick a flower|pull|You pull it from the plant.
drag a sledge|pull|The sledge follows the rope.
`,
  },
  {
    id: 'y3.forces.magnets', year: 3, unit: 'forces',
    title: 'Will a magnet attract it?',
    groups: [{ key: 'yes', name: 'Magnetic' }, { key: 'no', name: 'Not magnetic' }],
    data: `
iron nail|yes|Iron is magnetic.
steel paper clip|yes|Steel contains iron.
steel pin|yes|Steel is magnetic.
steel spoon|yes|This spoon is steel.
iron bolt|yes|Iron is magnetic.
steel can|yes|A magnet picks up steel cans.
copper pipe|no|Copper is not magnetic.
aluminium foil|no|Aluminium is not magnetic.
gold ring|no|Gold is not magnetic.
wooden ruler|no|Wood is not magnetic.
plastic cup|no|Plastic is not magnetic.
glass marble|no|Glass is not magnetic.
rubber band|no|Rubber is not magnetic.
`,
  },
];
