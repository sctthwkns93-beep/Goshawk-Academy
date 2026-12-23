// Sort it sets for Year 6 (see js/content/science/sort.js for the line format and the rules).
// One line per item: word|group key|reason. Replace lines in place, never insert or reorder.
// Every set has at least 12 items so a round of 10 always has a choice.

export const SORT_Y6 = [
  // ---- Living things ----
  {
    id: 'y6.living.backbone', year: 6, unit: 'living',
    title: 'Backbone or no backbone?',
    groups: [{ key: 'vert', name: 'Vertebrate' }, { key: 'invert', name: 'Invertebrate' }],
    data: `
frog|vert|A frog is an amphibian with a backbone, so it is a vertebrate.
salmon|vert|A salmon is a fish with a backbone, so it is a vertebrate.
robin|vert|A robin is a bird with a backbone, so it is a vertebrate.
hedgehog|vert|A hedgehog is a mammal with a backbone, so it is a vertebrate.
grass snake|vert|A snake has a very long backbone, so it is a vertebrate.
bat|vert|A bat is a mammal with a backbone, so it is a vertebrate.
newt|vert|A newt is an amphibian with a backbone, so it is a vertebrate.
snail|invert|A snail has a shell but no backbone, so it is an invertebrate.
earthworm|invert|An earthworm has no bones at all, so it is an invertebrate.
spider|invert|A spider has no backbone, so it is an invertebrate.
bee|invert|A bee is an insect with no backbone, so it is an invertebrate.
jellyfish|invert|A jellyfish has no backbone, so it is an invertebrate.
crab|invert|A crab has a hard outer shell but no backbone, so it is an invertebrate.
octopus|invert|An octopus has no bones, so it is an invertebrate.
`,
  },
  {
    id: 'y6.living.kingdom', year: 6, unit: 'living',
    title: 'Plant, animal or fungus?',
    groups: [{ key: 'plant', name: 'Plant' }, { key: 'animal', name: 'Animal' }, { key: 'fungus', name: 'Fungus' }],
    data: `
oak tree|plant|An oak tree makes its own food using light, so it is a plant.
moss|plant|Moss makes its own food using light, so it is a plant.
fern|plant|A fern makes its own food using light, so it is a plant.
daisy|plant|A daisy is a flowering plant.
pine tree|plant|A pine tree is a plant that carries its seeds in cones.
grass|plant|Grass makes its own food using light, so it is a plant.
ladybird|animal|A ladybird eats other living things, so it is an animal.
slug|animal|A slug moves about to find food, so it is an animal.
sparrow|animal|A sparrow is a bird, and birds are animals.
starfish|animal|A starfish may look unusual, but it is an animal.
shark|animal|A shark is a fish, and fish are animals.
mushroom|fungus|A mushroom cannot make its own food. It is a fungus.
toadstool|fungus|A toadstool is a fungus.
bread mould|fungus|Mould on bread is a fungus feeding on the bread.
yeast|fungus|Yeast is a tiny single celled fungus.
`,
  },
  // ---- Animals, including humans ----
  {
    id: 'y6.animals.system', year: 6, unit: 'animals',
    title: 'Blood or digestion?',
    groups: [{ key: 'circ', name: 'Circulatory system' }, { key: 'dig', name: 'Digestive system' }],
    data: `
heart|circ|The heart pumps blood, so it is part of the circulatory system.
arteries|circ|Arteries carry blood away from the heart.
veins|circ|Veins carry blood back to the heart.
capillaries|circ|Capillaries are the tiniest blood vessels.
blood|circ|Blood travels round the body in the circulatory system.
red blood cells|circ|Red blood cells carry oxygen in the blood.
platelets|circ|Platelets are parts of the blood that help cuts to clot.
stomach|dig|The stomach churns food, so it is part of the digestive system.
small intestine|dig|The small intestine absorbs nutrients from digested food.
large intestine|dig|The large intestine takes back water from leftover food.
food pipe|dig|The food pipe carries food down to the stomach.
teeth|dig|Teeth start to break food into smaller pieces.
saliva|dig|Saliva in the mouth starts to break down food.
tongue|dig|The tongue moves food around and helps you swallow.
`,
  },
  {
    id: 'y6.animals.choices', year: 6, unit: 'animals',
    title: 'Helps or harms the body?',
    groups: [{ key: 'help', name: 'Helps' }, { key: 'harm', name: 'Harms' }],
    data: `
daily exercise|help|Regular exercise keeps the heart and muscles strong.
a good night's sleep|help|Sleep helps the body to rest, grow and repair.
eating vegetables|help|Vegetables give you vitamins and fibre.
drinking water|help|Water helps every part of the body to work.
washing your hands|help|Washing hands stops germs spreading.
brushing your teeth|help|Brushing removes the food that germs feed on.
a balanced diet|help|A balanced diet gives the body what it needs.
smoking|harm|Smoke damages the lungs and heart.
drinking lots of alcohol|harm|Too much alcohol damages the liver.
breathing in others' smoke|harm|Other people's smoke can harm your lungs too.
taking someone else's medicine|harm|Medicine is only safe for the person it is meant for.
sweets all day|harm|Lots of sugar causes tooth decay.
never getting any exercise|harm|Without exercise the heart and muscles grow weaker.
staying up very late every night|harm|Too little sleep stops the body resting properly.
`,
  },
  // ---- Evolution and inheritance ----
  {
    id: 'y6.evolution.inherit', year: 6, unit: 'evolution',
    title: 'Inherited or not?',
    groups: [{ key: 'inh', name: 'Inherited' }, { key: 'not', name: 'Not inherited' }],
    data: `
natural eye colour|inh|Eye colour is passed from parents in their genes.
natural hair colour|inh|Natural hair colour is passed from parents in their genes.
blood group|inh|Your blood group comes from your parents.
a dog's coat colour|inh|A puppy gets its coat colour from its parents.
colour of a flower's petals|inh|Petal colour is passed on from the parent plants.
having five fingers|inh|The number of fingers is part of the body plan we inherit.
a zebra's stripes|inh|A zebra is born with stripes because of its genes.
a scar on your knee|not|A scar comes from an injury during your life.
a broken arm|not|A broken bone is caused by an accident.
being able to ride a bike|not|Riding a bike is a skill you learn.
speaking French|not|A language is learned from the people around you.
a suntan|not|A suntan is caused by the Sun.
pierced ears|not|Ears are pierced during a person's life.
a new haircut|not|A haircut changes how you look but is not passed on.
`,
  },
  {
    id: 'y6.evolution.extinct', year: 6, unit: 'evolution',
    title: 'Alive today or extinct?',
    groups: [{ key: 'alive', name: 'Alive today' }, { key: 'extinct', name: 'Extinct' }],
    data: `
giant panda|alive|Giant pandas still live in China.
blue whale|alive|Blue whales still swim in the oceans.
tiger|alive|Tigers are endangered but still alive.
African elephant|alive|African elephants are still alive today.
Komodo dragon|alive|Komodo dragons still live in Indonesia.
kiwi bird|alive|Kiwis still live in New Zealand.
crocodile|alive|Crocodiles are still alive, though their family is very old.
dodo|extinct|The last dodos died hundreds of years ago.
woolly mammoth|extinct|Woolly mammoths died out thousands of years ago.
Tyrannosaurus rex|extinct|Tyrannosaurus rex died out about 66 million years ago.
trilobite|extinct|Trilobites are known today only from fossils.
ammonite|extinct|Ammonites are known today only from fossils.
great auk|extinct|The great auk was a seabird that died out in the 1800s.
sabre-toothed cat|extinct|Sabre-toothed cats died out thousands of years ago.
`,
  },
  // ---- Light ----
  {
    id: 'y6.light.source', year: 6, unit: 'light',
    title: 'Makes light or reflects it?',
    groups: [{ key: 'makes', name: 'Makes light' }, { key: 'reflects', name: 'Only reflects' }],
    data: `
the Sun|makes|The Sun makes its own light.
a distant star|makes|Stars make their own light.
a candle flame|makes|A flame gives out light.
a torch that is on|makes|A switched on torch makes light.
a lit lamp|makes|A lit lamp makes light.
a firework exploding|makes|Fireworks give out light as they burn.
a glow-worm|makes|A glow-worm makes its own light.
the Moon|reflects|The Moon reflects light from the Sun.
a mirror|reflects|A mirror bounces light but makes none.
a silver spoon|reflects|A spoon shines only when light hits it.
a bicycle reflector|reflects|A reflector bounces light back.
a white wall|reflects|A wall can only be seen when light bounces off it.
a diamond ring|reflects|A diamond sparkles by reflecting light.
a high-visibility strip|reflects|The strip shines when a light hits it.
`,
  },
  {
    id: 'y6.light.through', year: 6, unit: 'light',
    title: 'How much light gets through?',
    groups: [{ key: 'clear', name: 'Transparent' }, { key: 'some', name: 'Translucent' }, { key: 'none', name: 'Opaque' }],
    data: `
a clean window|clear|You can see clearly through a window, so it is transparent.
clean water in a glass|clear|You can see through clean water, so it is transparent.
spectacle lenses|clear|Lenses must be transparent so the wearer can see.
clear plastic wrap|clear|You can see clearly through it, so it is transparent.
tracing paper|some|Some light gets through but the view is blurred, so it is translucent.
frosted glass|some|Frosted glass lets light through without a clear view.
greaseproof paper|some|Greaseproof paper lets some light through.
a thin white tissue|some|A tissue lets some light through but you cannot see clearly.
a brick|none|No light passes through a brick, so it is opaque.
a wooden door|none|No light passes through wood like this, so it is opaque.
a metal tray|none|Metal blocks light, so it is opaque.
a thick book|none|Light cannot pass through a thick book, so it is opaque.
a stone|none|A stone blocks light, so it is opaque.
`,
  },
  // ---- Electricity ----
  {
    id: 'y6.electricity.lights', year: 6, unit: 'electricity',
    title: 'Will the lamp light?',
    groups: [{ key: 'yes', name: 'Lights' }, { key: 'no', name: 'Stays off' }],
    data: `
a complete loop with a cell|yes|A complete loop with a cell lets current flow.
switch closed|yes|A closed switch completes the loop.
gap bridged with a paperclip|yes|A metal paperclip conducts, so the loop is complete.
gap bridged with a coin|yes|A metal coin conducts, so the loop is complete.
two cells the same way round|yes|Both cells push the same way, so the lamp lights.
gap bridged with foil|yes|Metal foil conducts, so the loop is complete.
switch open|no|An open switch leaves a gap.
one wire unplugged|no|An unplugged wire breaks the loop.
no cell in the loop|no|Without a cell there is no push.
gap bridged with plastic|no|Plastic is an insulator, so no current flows.
gap bridged with string|no|Dry string is an insulator, so no current flows.
gap bridged with a rubber band|no|Rubber is an insulator, so no current flows.
a broken lamp filament|no|A broken filament leaves a gap inside the lamp.
`,
  },
  {
    id: 'y6.electricity.output', year: 6, unit: 'electricity',
    title: 'What does it give out?',
    groups: [{ key: 'light', name: 'Light' }, { key: 'sound', name: 'Sound' }, { key: 'move', name: 'Movement' }],
    data: `
lamp|light|A lamp turns electricity into light.
torch bulb|light|A torch bulb gives out light.
LED|light|An LED is a small light.
fairy lights|light|Fairy lights are lots of small lamps.
buzzer|sound|A buzzer makes a buzzing sound.
doorbell|sound|A doorbell rings or chimes.
loudspeaker|sound|A loudspeaker turns electricity into sound.
smoke alarm siren|sound|The siren makes a loud noise to warn people.
motor|move|A motor turns.
electric fan|move|A fan's motor spins the blades.
washing machine drum|move|A motor turns the drum.
toy car wheels|move|A motor drives the wheels.
`,
  },
];
