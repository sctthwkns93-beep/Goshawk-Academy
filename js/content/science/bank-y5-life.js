// Year 5 Science: Living things and their habitats, Animals including humans. Written by hand.
// Same line format as bank-y4-life.js. Never insert or reorder lines: replace lines in place.
import { lifeCycle, table, barChart } from './pictures.js';

export const Y5_LIFE = [
  { key: 'lifecycles', unit: 'living', name: 'Life cycles',
    hint: 'Mammals give birth to live young. Birds and most amphibians and insects hatch from eggs. Some insects change completely as they grow.',
    pics: {
      butterfly: () => lifeCycle(['egg', 'caterpillar', '?', 'butterfly']),
      frog: () => lifeCycle(['frogspawn', 'tadpole', '?', 'adult frog']),
      bird: () => lifeCycle(['egg', 'chick', 'fledgling', 'adult bird']),
      grasshopper: () => lifeCycle(['egg', 'nymph', 'adult grasshopper']),
      eggs: () => table({ head: ['Animal', 'Eggs laid at one time'], rows: [['frog', 'about 2,000'], ['robin', 'about 5'], ['blackbird', 'about 4'], ['salmon', 'about 5,000']] }),
    },
    data: `
C|What is a life cycle?|the stages a living thing goes through during its life|a bike with one wheel#the way blood moves round the body#the path of the Moon|A life cycle runs from birth, through growing and having young, to death.
C|Which stage is missing from this butterfly life cycle?|chrysalis|tadpole#nymph#seed|A caterpillar forms a chrysalis (pupa), and the butterfly comes out of it.|@butterfly
C|Which stage is missing from this frog life cycle?|froglet|chrysalis#chick#nymph|A tadpole grows legs and becomes a froglet before it becomes an adult frog.|@frog
F|Mammals usually give birth to live young.|true|Most mammals grow their babies inside the mother. Only a few, such as the platypus, lay eggs.
C|Which animal hatches from an egg?|robin|dog#horse#human|Birds lay eggs, and the chicks hatch out of them.
C|What is a young frog called?|tadpole|caterpillar#kitten#calf|Frogs begin life as tadpoles living in water.
F|A caterpillar is a young butterfly.|true|The caterpillar is the larva stage of a butterfly.
C|What happens inside a chrysalis?|The caterpillar changes into a butterfly.|The egg is laid.#The butterfly finds food.#The tadpole grows legs.|Inside the chrysalis the caterpillar's body is completely rebuilt.
C|What is a complete change of body shape during a life cycle called?|metamorphosis|migration#hibernation#reproduction|Butterflies and frogs go through metamorphosis.
C|How is a mammal's life cycle different from a bird's?|Mammals are born alive. Birds hatch from eggs.|Mammals hatch from eggs. Birds are born alive.#Birds feed their young milk.#Mammals never grow up.|Mammal babies grow inside their mother. Bird chicks grow inside eggs.
C|In this bird life cycle, what comes straight after the chick?|fledgling|egg#adult bird#tadpole|A chick grows feathers and becomes a fledgling, ready to leave the nest.|@bird
C|Which animal goes through egg, nymph, adult (with no pupa)?|grasshopper|butterfly#frog#robin|A grasshopper nymph looks like a small adult. It grows without a pupa stage.|@grasshopper
C|Use the table. Which animal lays the most eggs at one time?|salmon|frog#robin#blackbird|About 5,000 is the biggest number in the table.|@eggs
C|Use the table. Why might frogs and salmon lay so many eggs?|Many eggs and young are eaten, so only a few survive.|They have nowhere to keep them.#All of them grow into adults.#Big animals always lay more eggs.|Fish and frogs do not look after their eggs, so lots are eaten. Birds lay a few eggs and care for them.|@eggs
F|Amphibians spend part of their life cycle in water.|true|Frogs and newts lay eggs in water, and their young live there.
C|What do all life cycles have in common?|birth, growth, reproduction and death|eggs and tadpoles#flying and swimming#milk and fur|Every living thing is born, grows, can reproduce and dies.
C|A dragonfly goes egg, nymph, adult. A ladybird goes egg, larva, pupa, adult. What is different?|The ladybird has a pupa stage.|The dragonfly has a pupa stage.#The ladybird has no eggs.#They are exactly the same.|Ladybirds go through complete metamorphosis with a pupa. Dragonflies do not.
C|Jane Goodall spent years watching chimpanzees in the wild. What did this help her learn?|how chimpanzees live and raise their young|how to build a chrysalis#how frogs lay eggs#what plants need to grow|Careful watching over a long time is how scientists study animal life cycles.
C|A scientist wants to study a frog's life cycle. What is the best way?|Observe frogspawn regularly until adult frogs appear.|Look at one tadpole once.#Read the weather forecast.#Count the leaves on a tree.|Watching the same animals over weeks shows each stage of the life cycle.
F|A tadpole breathes with gills, but an adult frog can breathe with lungs.|true|Tadpoles live underwater and use gills. Adult frogs grow lungs and can live on land.
` },

  { key: 'reproduction', unit: 'living', name: 'Reproduction in plants and animals',
    hint: 'Sexual reproduction needs two parents. Asexual reproduction needs only one, such as bulbs, runners and cuttings.',
    pics: {
      flower: () => lifeCycle(['seed', 'seedling', 'flowering plant', '?']),
      cuttings: () => barChart({ labels: ['Water', 'Damp soil', 'Dry soil'], values: [8, 9, 1], axis: 'Cuttings that grew roots (of 10)', step: 2, max: 10 }),
    },
    data: `
C|What does reproduction mean?|making new living things (offspring)|eating food#growing taller#moving about|Living things reproduce to make young, so their kind carries on.
C|How many parents are needed for sexual reproduction?|2|1#3#none|Sexual reproduction joins cells from two parents.
C|Which part of a flowering plant makes seeds?|the flower|the root#the stem#the leaf|After pollination, seeds form in the flower.
F|Bees help to pollinate flowers.|true|Bees carry pollen from flower to flower.
C|What is pollen moved by?|insects and the wind|the roots#the soil#the Moon|Insects and the wind carry pollen between flowers.
C|Which plant can grow from a bulb?|daffodil|oak tree#strawberry#sunflower|Daffodils grow new plants from bulbs under the ground.
F|Some plants can make new plants from just one parent.|true|This is asexual reproduction, such as bulbs, runners and cuttings.
C|What stage is missing from this flowering plant life cycle?|pollination and seeds forming|metamorphosis#tadpole#chrysalis|Flowers are pollinated and then make seeds, which start the cycle again.|@flower
C|What is a runner on a strawberry plant?|a stem that grows along the ground and makes a new plant|a type of fruit#a root that stores water#a kind of flower|Strawberry runners grow new plants without seeds.
C|What is a cutting?|a piece of a plant that grows roots and becomes a new plant|a seed#a flower#a type of soil|Gardeners take cuttings to grow new plants from one parent.
C|Which new plant will look exactly like its parent?|one grown from a cutting|one grown from a seed with two parents#all plants look exactly the same#one grown from pollen alone|A cutting has only one parent, so it is a copy of that plant.
C|What is fertilisation in a flower?|when pollen joins with an egg cell in the flower|when the plant gets water#when a flower opens#when leaves fall off|After pollination, fertilisation lets a seed start to form.
C|Use the chart. Where did fewest cuttings grow roots?|dry soil|water#damp soil#they were all the same|Only 1 cutting grew roots in dry soil.|@cuttings
C|What does the chart suggest cuttings need to grow roots?|water|darkness#dry soil#nothing at all|Cuttings in water and damp soil did well. Dry soil did not.|@cuttings
C|Which is an example of sexual reproduction?|a seed made after pollination|a potato tuber sprouting#a spider plant growing a baby plant#a cutting growing roots|Seeds come from two parents joining, so they are sexual reproduction.
C|Which is an example of asexual reproduction?|a potato growing from a tuber|a bird laying an egg#a seed forming in a flower#a puppy being born|A tuber grows into a new plant with only one parent.
F|Animals that come from two parents are usually exactly the same as one parent.|false|Offspring from two parents get a mix of features, so they are similar but not identical.
C|Why do many flowers have bright petals and a sweet smell?|to attract insects for pollination|to scare away animals#to keep warm#to make the roots grow|Insects visit for nectar and carry pollen away.
C|In the cuttings test, what should be the same for each group?|the type of plant and the number of days|whether it was in water or soil#how many roots grew#nothing at all|Only the place (water, damp or dry soil) should change. The roots are what is measured.|@cuttings
C|Why is wind pollination useful for grasses?|Grasses do not need bright flowers to attract insects.|Grasses have no pollen.#Wind makes grass taller.#Insects cannot fly near grass.|The wind blows their light pollen from plant to plant.
` },

  { key: 'growth', unit: 'animals', name: 'Human growth and old age',
    hint: 'Humans grow from baby to child, through puberty as a teenager, to adult and then old age.',
    pics: {
      stages: () => lifeCycle(['baby', 'child', '?', 'adult', 'older adult']),
      gestation: () => table({ head: ['Animal', 'Average adult mass', 'Gestation'], rows: [['hamster', '0.1 kg', '16 days'], ['cat', '4 kg', '9 weeks'], ['human', '70 kg', '9 months'], ['elephant', '5,000 kg', '22 months']] }),
      height: () => barChart({ labels: ['Age 1', 'Age 5', 'Age 10', 'Age 15', 'Age 20'], values: [75, 110, 140, 165, 170], axis: 'Height (cm)', step: 20, max: 180 }),
    },
    data: `
C|What is the first stage of human life after birth?|baby|teenager#adult#toddler|Humans are born as babies, then grow into toddlers and children.
C|Which stage is missing?|teenager|baby#toddler#embryo|Between childhood and adulthood comes the teenage years.|@stages
C|What is puberty?|when the body changes from a child's into an adult's|when a baby is born#when teeth fall out#when you stop growing|Puberty happens in the teenage years.
F|Babies depend on adults to feed and care for them.|true|Human babies cannot look after themselves.
C|Roughly how long does a human baby grow inside its mother before birth?|9 months|9 weeks#9 days#9 years|Human pregnancy lasts about 9 months.
C|Which change often happens in old age?|hair turning grey|growing taller#getting milk teeth#going through puberty|As people get older, hair often turns grey and skin wrinkles.
F|Humans keep growing taller all through their lives.|false|Most people stop growing taller in their late teens or early twenties.
C|What is the time a baby grows inside its mother called?|gestation|hibernation#migration#evaporation|Gestation is the time from fertilisation to birth.
C|Use the table. Which animal has the longest gestation?|elephant|human#cat#hamster|An elephant's gestation is about 22 months.|@gestation
C|Use the table. What pattern does it show?|Bigger animals usually have longer gestation.|Smaller animals have longer gestation.#All gestation times are the same.#Mass makes no difference.|As mass goes up, the gestation time goes up too.|@gestation
C|Which change happens during puberty?|the body grows quickly and changes shape|hair turns grey#milk teeth start to grow#the body shrinks|Teenagers often have growth spurts as well as other body changes.
C|What can older people do to stay healthy?|keep active and eat a balanced diet|stop moving#eat only sweets#never sleep|Exercise and good food help people stay healthy at every age.
C|Use the chart. How tall was the person at age 10?|140 cm|110 cm#165 cm#120 cm|The bar for age 10 reaches 140.|@height
C|Use the chart. Between which ages did the person grow least?|15 and 20|1 and 5#5 and 10#10 and 15|From 165 cm to 170 cm is only 5 cm, the smallest change.|@height
C|What is the correct order?|baby, child, teenager, adult, older adult|child, baby, adult, teenager, older adult#baby, teenager, child, adult, older adult#adult, child, baby, teenager, older adult|Humans go from baby to child, teenager, adult and older adult.
F|Puberty starts at the same age for everyone.|false|It usually starts between about 8 and 14, and is different for each person.
C|Why do children need more food for their size than many adults?|They are growing.|They sleep more.#They have fewer teeth.#Their hearts are bigger.|Growing bodies need lots of energy and nutrients.
C|Sam wants to find out if taller people have bigger feet. What should he measure?|the height and the foot length of each person|only height#only eye colour#how fast they run|To look for a pattern, he needs both measurements for each person.
C|Why should Sam measure lots of people, not just two?|to see whether there is a real pattern|to make the test quicker#because two is too many#so nobody is left out of lunch|More results show whether a pattern is true for most people.
C|The human body slowly stops working as well in old age. Which is an example?|eyesight getting weaker|growing new teeth#getting taller#hair growing darker|Many older people need glasses as their eyes change.
` },
];
