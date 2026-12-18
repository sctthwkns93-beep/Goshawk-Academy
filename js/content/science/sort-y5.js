// Sort it sets for Year 5 (see js/content/science/sort.js for the line format and the rules).
// One line per item: word|group key|reason. Replace lines in place, never insert or reorder.
// Every set has at least 12 items so a round of 10 always has a choice.

export const SORT_Y5 = [
  // ---- Living things ----
  {
    id: 'y5.living.cycle', year: 5, unit: 'living',
    title: 'Which life cycle?',
    groups: [{ key: 'amph', name: 'Amphibian' }, { key: 'insect', name: 'Insect' }, { key: 'bird', name: 'Bird' }],
    data: `
frogspawn|amph|Frogspawn is a clump of jelly-like eggs laid in water. It is the first stage of an amphibian life cycle.
tadpole|amph|A tadpole is a young frog. It lives in water, so this is an amphibian life cycle.
froglet|amph|A froglet is a tiny frog that still has a little tail. It is a stage in an amphibian life cycle.
jelly-like eggs laid in a pond|amph|Amphibians lay soft, jelly-like eggs in water.
tadpole growing back legs|amph|A tadpole grows back legs, then front legs, as it turns into a frog. This is an amphibian life cycle.
caterpillar|insect|A caterpillar is the young stage of a butterfly or moth, so it belongs to an insect life cycle.
chrysalis|insect|A butterfly changes inside its chrysalis. This is a stage in an insect life cycle.
pupa|insect|The pupa is the stage when an insect changes into an adult, so it belongs to an insect life cycle.
tiny egg laid on a leaf|insect|Many butterflies lay tiny eggs on leaves, so this is an insect life cycle.
newly emerged butterfly|insect|A butterfly comes out of its chrysalis as an adult insect.
chick|bird|A chick is a young bird that hatches from an egg, so this is a bird life cycle.
fledgling|bird|A fledgling is a young bird that has grown the feathers it needs to fly. It is a stage in a bird life cycle.
nestling|bird|A nestling is a young bird that stays in the nest and is fed by its parents. It is a stage in a bird life cycle.
hard-shelled egg in a nest|bird|Birds lay eggs with hard shells, usually in a nest. This is a bird life cycle.
bird sitting on her eggs|bird|Birds keep their eggs warm by sitting on them. This is a bird life cycle.
`,
  },
  {
    id: 'y5.living.seed', year: 5, unit: 'living',
    title: 'Does it grow from a seed?',
    groups: [{ key: 'seed', name: 'From a seed' }, { key: 'noseed', name: 'Not from a seed' }],
    data: `
sunflower seed|seed|A new sunflower plant grows from its seed.
acorn|seed|An acorn is the seed of an oak tree, so a new oak grows from a seed.
bean seed|seed|A new bean plant grows from a bean seed.
apple pip|seed|An apple pip is a seed. A new apple tree can grow from it.
pea|seed|A pea is a seed, and a new pea plant can grow from it.
conker|seed|A conker is the seed of a horse chestnut tree.
strawberry runner|noseed|A strawberry plant sends out runners. New plants grow from them without any seeds.
potato tuber|noseed|A new potato plant grows from a tuber, not a seed.
daffodil bulb|noseed|A daffodil grows from a bulb, not a seed.
spider plant plantlet|noseed|Plantlets grow on a spider plant's stems and take root, with no seeds needed.
geranium cutting|noseed|A cutting is a piece of stem that grows roots. No seed is used.
tulip bulb|noseed|A tulip grows from a bulb, not a seed.
`,
  },

  // ---- Human growth (the Animals unit in Year 5) ----
  {
    id: 'y5.animals.stage', year: 5, unit: 'animals',
    title: 'Which stage of life?',
    groups: [{ key: 'baby', name: 'Baby' }, { key: 'teen', name: 'Teenager' }, { key: 'older', name: 'Older adult' }],
    data: `
drinks only milk|baby|A baby drinks only milk at first.
cannot walk or talk yet|baby|A baby cannot walk or talk yet.
has no teeth yet|baby|A baby is born with no teeth. The first ones come through later.
sleeps most of the day|baby|A baby sleeps for much of the day and night.
learns to crawl|baby|Learning to crawl is one of the first ways a baby learns to move about.
puberty begins|teen|Puberty is when a body starts to change into an adult body. It happens in the teenage years.
voice breaks|teen|A boy's voice gets deeper during puberty, in the teenage years.
body starts changing into an adult body|teen|These changes happen during puberty, in the teenage years.
growth spurt in the teenage years|teen|Teenagers often grow very quickly for a while.
takes GCSE exams|teen|GCSE exams are taken at the age of about 15 or 16, so this is a teenager.
may retire from work|older|Many older adults stop working and retire.
skin gets more wrinkles|older|Skin gets more wrinkles as people grow older.
bones can become more brittle|older|Bones can become weaker and more brittle in older age.
hearing and eyesight may get weaker|older|Older adults often find that their hearing and eyesight get weaker.
may use a walking stick|older|Some older adults use a walking stick to help them move about.
`,
  },
  {
    id: 'y5.animals.gest', year: 5, unit: 'animals',
    title: 'Short or long pregnancy?',
    groups: [{ key: 'short', name: 'Under 3 months' }, { key: 'long', name: 'Over 6 months' }],
    data: `
mouse|short|A mouse is pregnant for only about 3 weeks.
hamster|short|A hamster is pregnant for only about 2 to 3 weeks.
rabbit|short|A rabbit is pregnant for about a month.
cat|short|A cat is pregnant for about 2 months.
dog|short|A dog is pregnant for about 2 months.
guinea pig|short|A guinea pig is pregnant for about 2 months.
elephant|long|An elephant is pregnant for about 22 months, longer than any other land animal.
giraffe|long|A giraffe is pregnant for about 15 months.
horse|long|A horse is pregnant for about 11 months.
cow|long|A cow is pregnant for about 9 months.
human|long|A human is pregnant for about 9 months.
blue whale|long|A blue whale is pregnant for about 11 months.
`,
  },

  // ---- Materials ----
  {
    id: 'y5.materials.sol', year: 5, unit: 'materials',
    title: 'Does it dissolve in water?',
    groups: [{ key: 'yes', name: 'Dissolves' }, { key: 'no', name: 'Does not dissolve' }],
    data: `
sugar|yes|Sugar is soluble. It dissolves in water to make a solution.
salt|yes|Salt is soluble. It dissolves in water to make a solution.
instant coffee|yes|Instant coffee granules dissolve in hot water.
bicarbonate of soda|yes|Bicarbonate of soda dissolves in water.
Epsom salts|yes|Epsom salts dissolve in water.
jelly crystals|yes|Jelly crystals dissolve in hot water.
sand|no|Sand is insoluble. It does not dissolve and sinks to the bottom.
flour|no|Flour does not dissolve. It makes the water cloudy and then settles.
pepper|no|Ground pepper does not dissolve. It floats or sinks.
rice|no|Rice does not dissolve in water.
pebbles|no|Pebbles are insoluble. They do not dissolve.
sawdust|no|Sawdust does not dissolve. It floats on the water.
lentils|no|Lentils do not dissolve in water.
`,
  },
  {
    id: 'y5.materials.rev', year: 5, unit: 'materials',
    title: 'Reversible or irreversible?',
    groups: [{ key: 'rev', name: 'Reversible' }, { key: 'irrev', name: 'Irreversible' }],
    data: `
ice melting|rev|Melted ice can be frozen again, so the change is reversible.
chocolate melting|rev|Melted chocolate can set again as it cools, so the change is reversible.
water freezing|rev|Ice can melt back into water, so the change is reversible.
sugar dissolving in water|rev|You can get the sugar back by letting the water evaporate, so the change is reversible.
wax melting|rev|Melted wax goes solid again as it cools, so the change is reversible.
steam condensing into water|rev|Water can be heated to make steam again, so the change is reversible.
butter melting|rev|Melted butter goes solid again as it cools, so the change is reversible.
salt dissolving in water|rev|You can get the salt back by letting the water evaporate, so the change is reversible.
burning wood|irrev|Burning makes new materials such as ash and smoke. You cannot get the wood back.
baking a cake|irrev|Baking makes a new material. You cannot turn a cake back into the mixture.
frying an egg|irrev|A fried egg cannot go back to a runny egg, so the change is irreversible.
iron nail rusting|irrev|Rust is a new material. You cannot turn it back into shiny iron.
toasting bread|irrev|Toast cannot be turned back into bread.
vinegar and bicarbonate of soda fizzing|irrev|They make a new gas. You cannot get the vinegar and bicarbonate of soda back.
boiling an egg|irrev|A boiled egg cannot go back to a runny egg.
concrete setting|irrev|Once concrete has set hard, it cannot be turned back into a runny mix.
`,
  },
  {
    id: 'y5.materials.mag', year: 5, unit: 'materials',
    title: 'Magnetic or not magnetic?',
    groups: [{ key: 'mag', name: 'Magnetic' }, { key: 'non', name: 'Not magnetic' }],
    data: `
iron nail|mag|Iron is a magnetic metal, so a magnet pulls an iron nail.
steel paper clip|mag|Steel contains iron, so a magnet pulls a steel paper clip.
steel screw|mag|Steel contains iron, so a magnet pulls a steel screw.
iron filings|mag|Iron filings are tiny bits of iron, so a magnet pulls them.
bicycle chain|mag|A bicycle chain is made of steel, which contains iron, so it is magnetic.
steel food can|mag|A food can is made of steel, which contains iron, so it is magnetic.
aluminium foil|non|Aluminium is a metal but it is not magnetic. Only a few metals, such as iron and steel, are magnetic.
copper wire|non|Copper is a metal but it is not magnetic. Only a few metals, such as iron and steel, are magnetic.
plastic ruler|non|Plastic is not magnetic.
wooden spoon|non|Wood is not magnetic.
glass marble|non|Glass is not magnetic.
brass key|non|Brass is a metal but it is not magnetic. Only a few metals, such as iron and steel, are magnetic.
rubber band|non|Rubber is not magnetic.
gold ring|non|Gold is a metal but it is not magnetic. Only a few metals, such as iron and steel, are magnetic.
aluminium drinks can|non|Aluminium is a metal but it is not magnetic. Only a few metals, such as iron and steel, are magnetic.
`,
  },

  // ---- Earth and space ----
  {
    id: 'y5.space.body', year: 5, unit: 'space',
    title: 'Star, planet or moon?',
    groups: [{ key: 'star', name: 'Star' }, { key: 'planet', name: 'Planet' }, { key: 'moon', name: 'Moon' }],
    data: `
the Sun|star|The Sun is a star. It makes its own light and heat.
Sirius|star|Sirius is the brightest star in the night sky.
Polaris|star|Polaris is the North Star. It is a star, not a planet.
Betelgeuse|star|Betelgeuse is a huge red star in the constellation of Orion.
Proxima Centauri|star|Proxima Centauri is a star. It is the nearest one to our Sun.
Venus|planet|Venus is a planet that goes round the Sun.
Earth|planet|Earth is a planet that goes round the Sun.
Mars|planet|Mars is a planet that goes round the Sun.
Jupiter|planet|Jupiter is the biggest planet in the solar system.
Saturn|planet|Saturn is a planet with bright rings.
Neptune|planet|Neptune is the planet furthest from the Sun.
the Moon|moon|The Moon is Earth's moon. It goes round the Earth.
Titan|moon|Titan is a moon of Saturn.
Europa|moon|Europa is a moon of Jupiter.
Phobos|moon|Phobos is a moon of Mars.
Ganymede|moon|Ganymede is a moon of Jupiter. It is the biggest moon in the solar system.
`,
  },
  {
    id: 'y5.space.fact', year: 5, unit: 'space',
    title: 'Sun, Earth or Moon?',
    groups: [{ key: 'sun', name: 'Sun' }, { key: 'earth', name: 'Earth' }, { key: 'moon', name: 'Moon' }],
    data: `
is a star|sun|The Sun is a star.
gives out its own light|sun|The Sun makes its own light. The Moon and the Earth do not.
is a ball of hot glowing gas|sun|The Sun is a giant ball of hot, glowing gas.
is much bigger than the other two|sun|The Sun is far bigger than the Earth and the Moon.
is at the centre of our solar system|sun|The Earth and the other planets go round the Sun.
spins once in about 24 hours|earth|The Earth spins once in about 24 hours, which gives us day and night.
has oceans of liquid water|earth|The Earth has oceans of liquid water. The Sun and the Moon do not.
has air that living things breathe|earth|The Earth has air that plants and animals need.
is home to living things|earth|The Earth is the only one of the three with living things.
has clouds and weather|earth|The Earth has clouds, wind and rain.
is covered in craters|moon|Rocks from space have hit the Moon and left craters.
has no air or weather|moon|The Moon has no air, so it has no wind, clouds or rain.
goes around the Earth|moon|The Moon travels round the Earth.
has phases such as a crescent and a full Moon|moon|We see different amounts of the lit side of the Moon as it goes round the Earth.
has footprints left by astronauts|moon|Astronauts have walked on the Moon. Their footprints are still there.
is a natural satellite of Earth|moon|A satellite is something that orbits a planet. The Moon is Earth's natural satellite.
`,
  },
  {
    id: 'y5.space.move', year: 5, unit: 'space',
    title: 'Spin or orbit?',
    groups: [{ key: 'spin', name: 'Spin' }, { key: 'orbit', name: 'Orbit' }],
    data: `
Earth turning once in 24 hours|spin|Earth turns on its own axis once a day. This is spinning, also called rotation.
a skater turning on the spot|spin|The skater turns round on the spot. This is spinning.
a wheel turning on its axle|spin|A wheel turns round on its axle. This is spinning.
a spinning top|spin|A top turns round on its own point. This is spinning.
a planet turning on its axis|spin|A planet turns round on its own axis. This is spinning, also called rotation.
a roundabout turning|spin|A roundabout turns round on its own centre. This is spinning.
the Moon travelling round Earth|orbit|The Moon travels in a path around the Earth. This is an orbit.
Earth travelling round the Sun|orbit|Earth travels in a path around the Sun. This is an orbit.
a satellite circling Earth|orbit|A satellite travels in a path around the Earth. This is an orbit.
the planets going round the Sun|orbit|The planets travel in paths around the Sun. These are orbits.
the space station circling Earth|orbit|The space station travels in a path around the Earth. This is an orbit.
a comet looping round the Sun|orbit|A comet travels in a long path around the Sun. This is an orbit.
`,
  },

  // ---- Forces ----
  {
    id: 'y5.forces.which', year: 5, unit: 'forces',
    title: 'Which force is it?',
    groups: [{ key: 'grav', name: 'Gravity' }, { key: 'fric', name: 'Friction' }, { key: 'resist', name: 'Air or water resistance' }],
    data: `
an apple falling from a tree|grav|Gravity pulls things down towards the ground.
a ball dropping to the ground|grav|Gravity pulls the ball down towards the ground.
you landing after a jump|grav|Gravity pulls you back down to the ground.
water running downhill|grav|Gravity pulls the water down the slope.
rain falling from the clouds|grav|Gravity pulls the rain down to the ground.
rubbing your hands to warm them|fric|Friction between your hands makes heat.
brake pads slowing a bike wheel|fric|The brake pads rub on the wheel. This friction slows it down.
shoes gripping the pavement|fric|Friction between the shoes and the ground stops you slipping.
a sledge slowing down on grass|fric|Friction between the sledge and the grass slows it down.
sandpaper smoothing wood|fric|The sandpaper rubs against the wood. This friction wears the wood smooth.
a parachute slowing a skydiver|resist|The air pushes up against the big parachute. This is air resistance.
a cyclist crouching to go faster|resist|Crouching makes less air push against the cyclist. Air resistance is smaller.
a swimmer pushing through water|resist|The water pushes against the swimmer. This is water resistance.
a paper plane slowed by the air|resist|The air pushes against the plane as it moves. This is air resistance.
a boat's pointed front|resist|A pointed front pushes the water aside easily, so there is less water resistance.
`,
  },
  {
    id: 'y5.forces.mech', year: 5, unit: 'forces',
    title: 'Lever, pulley or gear?',
    groups: [{ key: 'lever', name: 'Lever' }, { key: 'pulley', name: 'Pulley' }, { key: 'gear', name: 'Gear' }],
    data: `
seesaw|lever|A seesaw is a plank that tilts on a pivot in the middle. It is a lever.
crowbar|lever|A crowbar is a bar that turns on a pivot to lift things. It is a lever.
wheelbarrow|lever|A wheelbarrow turns on its wheel, which is the pivot. It is a lever.
claw hammer pulling a nail|lever|The hammer turns on a pivot to lift the nail out. It is a lever.
bottle opener|lever|A bottle opener turns on a pivot to lever the lid off. It is a lever.
nutcracker|lever|A nutcracker turns on a pivot to crack the shell. It is a lever.
flagpole rope|pulley|The rope goes over a wheel at the top of the pole. It is a pulley.
crane cable|pulley|The cable goes over wheels so the crane can lift heavy things. It is a pulley.
well bucket rope|pulley|The rope goes over a wheel to lift the bucket. It is a pulley.
builder's hoist lifting bricks|pulley|A rope runs over a wheel to lift the bricks. It is a pulley.
sail ropes on a ship|pulley|Ropes run over wheels to raise the sails. They are pulleys.
bicycle gears|gear|Bicycle gears are wheels with teeth that fit together. They are gears.
rotary egg whisk|gear|Turning the handle turns toothed wheels that spin the whisk. They are gears.
clock cogs|gear|The cogs in a clock have teeth that fit together. They are gears.
car gearbox|gear|A gearbox is made of toothed wheels that fit together. They are gears.
wind-up alarm clock|gear|Toothed wheels inside the clock turn the hands. They are gears.
`,
  },
  {
    id: 'y5.forces.touch', year: 5, unit: 'forces',
    title: 'Touching or not touching?',
    groups: [{ key: 'contact', name: 'Contact force' }, { key: 'distance', name: 'Force at a distance' }],
    data: `
kicking a ball|contact|Your foot has to touch the ball to push it. This is a contact force.
pushing a shopping trolley|contact|Your hands touch the trolley to push it. This is a contact force.
friction between shoes and the floor|contact|Friction only works when two surfaces touch. It is a contact force.
air resistance on a parachute|contact|The air touches and pushes on the parachute. This is a contact force.
water resistance on a swimmer|contact|The water touches and pushes on the swimmer. This is a contact force.
pulling a door open|contact|Your hand touches the door handle to pull it. This is a contact force.
gravity pulling an apple down|distance|Gravity pulls without touching. It is a force at a distance.
a magnet picking up a paper clip|distance|The magnet pulls the paper clip before they touch. It is a force at a distance.
two magnets pushing apart|distance|Two magnets can push each other apart without touching. It is a force at a distance.
the Earth pulling on the Moon|distance|Gravity pulls the Moon across empty space. It is a force at a distance.
gravity holding you on the ground|distance|Gravity pulls on you without touching you. It is a force at a distance.
gravity pulling a skydiver down|distance|Gravity pulls without touching. It is a force at a distance.
`,
  },
];
