// Sort it sets for Year 2 (see js/content/science/sort.js for the line format and the rules).
// One line per item: word|group key|reason. Replace lines in place, never insert or reorder.
// Every set has at least 12 items so a round of 10 always has a choice.
// Not wired in yet: it is added to SETS in sort.js when Year 2 is switched on.

export const SORT_Y2 = [
  {
    id: 'y2.living.alive', year: 2, unit: 'living',
    title: 'Alive, once alive or never alive?',
    groups: [{ key: 'alive', name: 'Alive' }, { key: 'once', name: 'Once alive' }, { key: 'never', name: 'Never alive' }],
    data: `
cat|alive|A cat grows, feeds and breathes.
daisy|alive|A daisy grows in the grass.
worm|alive|A worm feeds and grows.
oak tree|alive|A tree grows and makes seeds.
ladybird|alive|A ladybird feeds and grows.
paper|once|Paper is made from trees.
wooden spoon|once|Its wood came from a tree.
dry leaf|once|It once grew on a plant.
feather|once|It grew on a bird.
rock|never|A rock has never been alive.
glass jar|never|Glass is made from sand.
metal key|never|Metal comes from the ground.
water|never|Water has never been alive.
`,
  },
  {
    id: 'y2.living.habitat', year: 2, unit: 'living',
    title: 'Pond, desert or wood?',
    groups: [{ key: 'pond', name: 'Pond' }, { key: 'desert', name: 'Desert' }, { key: 'wood', name: 'Wood' }],
    data: `
frog|pond|A frog lives in and near water.
newt|pond|A newt lays its eggs in ponds.
water lily|pond|A water lily floats on water.
pond snail|pond|A pond snail lives in water.
tadpole|pond|A tadpole swims in water.
camel|desert|A camel copes with hot, dry places.
cactus|desert|A cactus stores water for dry places.
scorpion|desert|Many scorpions live in hot deserts.
squirrel|wood|A squirrel lives in trees.
badger|wood|A badger digs its home in woods.
owl|wood|An owl often nests in trees.
bluebell|wood|Bluebells grow under trees in spring.
`,
  },
  {
    id: 'y2.plants.grows', year: 2, unit: 'plants',
    title: 'From a seed or a bulb?',
    groups: [{ key: 'seed', name: 'Seed' }, { key: 'bulb', name: 'Bulb' }],
    data: `
sunflower|seed|Sunflowers grow from seeds.
bean plant|seed|A bean is a seed.
pea plant|seed|A pea is a seed.
oak tree|seed|An acorn is the seed of an oak.
cress|seed|Cress grows from tiny seeds.
pumpkin|seed|Pumpkins grow from seeds.
poppy|seed|Poppies grow from tiny seeds.
daffodil|bulb|Daffodils grow from bulbs.
tulip|bulb|Tulips grow from bulbs.
snowdrop|bulb|Snowdrops grow from bulbs.
hyacinth|bulb|Hyacinths grow from bulbs.
bluebell|bulb|Bluebells grow from bulbs.
lily|bulb|Lilies grow from bulbs.
`,
  },
  {
    id: 'y2.plants.eat', year: 2, unit: 'plants',
    title: 'Which part do we eat?',
    groups: [{ key: 'root', name: 'Root' }, { key: 'leaf', name: 'Leaf' }, { key: 'fruit', name: 'Fruit or seed' }],
    data: `
carrot|root|A carrot is a root.
parsnip|root|A parsnip is a root.
radish|root|We eat the swollen root of a radish.
sweet potato|root|A sweet potato is a root.
lettuce|leaf|Lettuce is made of leaves.
spinach|leaf|We eat spinach leaves.
cabbage|leaf|A cabbage is a ball of leaves.
kale|leaf|We eat kale leaves.
apple|fruit|An apple is a fruit with seeds inside.
plum|fruit|A plum is a fruit with a stone.
tomato|fruit|A tomato has seeds, so it is a fruit.
pea|fruit|A pea is a seed.
pear|fruit|A pear is a fruit with seeds inside.
`,
  },
  {
    id: 'y2.animals.born', year: 2, unit: 'animals',
    title: 'Born or hatched from an egg?',
    groups: [{ key: 'born', name: 'Born' }, { key: 'egg', name: 'Hatched' }],
    data: `
puppy|born|A puppy is born from its mother.
kitten|born|A kitten is born from its mother.
lamb|born|A lamb is born from its mother.
calf|born|A calf is born from its mother.
foal|born|A foal is born from its mother.
human baby|born|Babies are born from their mothers.
piglet|born|A piglet is born from its mother.
chick|egg|A chick hatches from an egg.
duckling|egg|A duckling hatches from an egg.
tadpole|egg|A tadpole hatches from frogspawn.
baby turtle|egg|Turtles lay eggs.
caterpillar|egg|A caterpillar hatches from a tiny egg.
baby robin|egg|Robins lay eggs.
`,
  },
  {
    id: 'y2.animals.food', year: 2, unit: 'animals',
    title: 'Every day or only sometimes?',
    groups: [{ key: 'day', name: 'Every day' }, { key: 'some', name: 'Sometimes' }],
    data: `
apple|day|Fruit is good to eat every day.
carrot|day|Vegetables are good to eat every day.
peas|day|Vegetables are good to eat every day.
banana|day|Fruit is good to eat every day.
water|day|Our bodies need water every day.
brown bread|day|Bread gives us energy.
milk|day|Milk helps bones and teeth.
chocolate|some|It has lots of sugar, so it is a treat.
sweets|some|They have lots of sugar, so they are a treat.
cake|some|Cake is a sugary treat.
cola|some|Cola has lots of sugar.
crisps|some|Crisps are salty and fatty.
doughnut|some|A doughnut is a sugary treat.
`,
  },
  {
    id: 'y2.materials.made', year: 2, unit: 'materials',
    title: 'Wood, metal or fabric?',
    groups: [{ key: 'wood', name: 'Wood' }, { key: 'metal', name: 'Metal' }, { key: 'fabric', name: 'Fabric' }],
    data: `
log|wood|A log is cut from a tree.
twig|wood|A twig comes from a tree.
wooden block|wood|It is cut from wood.
tree stump|wood|A stump is the wood left in the ground.
coin|metal|Coins are made of metal.
nail|metal|A building nail is made of metal.
key|metal|Door keys are usually metal.
paper clip|metal|Most paper clips are bent metal wire.
foil|metal|Kitchen foil is very thin metal.
woolly jumper|fabric|Wool is made into fabric.
cotton sock|fabric|Cotton is a fabric.
towel|fabric|A towel is soft fabric.
scarf|fabric|A scarf is made of fabric.
`,
  },
  {
    id: 'y2.materials.see', year: 2, unit: 'materials',
    title: 'Can you see through it?',
    groups: [{ key: 'yes', name: 'See-through' }, { key: 'no', name: 'Not see-through' }],
    data: `
window pane|yes|Clear glass lets you see through.
glass of water|yes|Clear glass and water let you see through.
goldfish bowl|yes|It is clear, so you can watch the fish.
clean cling film|yes|Cling film is thin clear plastic.
magnifying glass|yes|You look through its lens.
reading glasses|yes|You look through the lenses.
brick|no|A brick blocks the light.
wooden door|no|Wood blocks the light.
metal spoon|no|Metal blocks the light.
book|no|Paper pages in a book block the light.
stone|no|Stone blocks the light.
cardboard box|no|Cardboard blocks the light.
`,
  },
];
