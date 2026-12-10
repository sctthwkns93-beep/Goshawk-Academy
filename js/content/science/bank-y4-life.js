// Year 4 Science: Living things and their habitats, Animals including humans. Written by hand.
// One question per line, 20 per topic: the first 7 easy, the next 7 middle, the last 6 hard.
//   C|question|right answer|wrong1#wrong2#wrong3|explanation        tap one choice
//   F|statement|true or false|explanation                          true or false
// Add |@name at the end of a line to show the picture called name from that topic's pics.
// Never insert or reorder lines: question IDs come from line numbers. Replace lines in place.
import { chain, key, table, barChart } from './pictures.js';

export const Y4_LIFE = [
  { key: 'grouping', unit: 'living', name: 'Grouping living things',
    hint: 'Look at the features: backbone or not, fur, feathers, scales, number of legs, flowers or not.',
    pics: {
      count: () => table({ head: ['Animal', 'Number found'], rows: [['woodlouse', '12'], ['worm', '8'], ['ant', '25'], ['snail', '5']] }),
      logs: () => barChart({ labels: ['Under logs', 'Open grass'], values: [18, 6], axis: 'Minibeasts found', step: 5, max: 20 }),
    },
    data: `
C|Which of these is a living thing?|tree|rock#cloud#plastic cup|A tree grows, needs water and makes new trees, so it is alive.
C|Which animal is a bird?|robin|bat#bee#frog|Birds have feathers, wings and beaks, and they lay eggs. A bat is a mammal.
C|Which animal is a fish?|salmon|dolphin#crab#seal|A salmon has scales and fins and breathes with gills. Dolphins and seals are mammals.
F|A spider is an insect.|false|Insects have 6 legs. Spiders have 8 legs, so they are not insects.
C|How many legs does an adult insect have?|6|4#8#10|Every adult insect has 6 legs and a body in 3 parts.
C|Which group does a frog belong to?|amphibians|reptiles#fish#mammals|Frogs are amphibians. They live in water when young and can live on land when grown.
C|Which animal is a mammal?|horse|snake#eagle#goldfish|Mammals have hair or fur and feed their babies milk. A horse is a mammal.
C|What is an animal with a backbone called?|vertebrate|invertebrate#insect#producer|Vertebrates have a backbone. Animals without one are invertebrates.
C|Which animal is an invertebrate?|snail|cat#trout#pigeon|A snail has no backbone, so it is an invertebrate.
C|Which animal is a reptile?|lizard|newt#toad#mouse|Reptiles have dry, scaly skin. Lizards are reptiles. Newts and toads are amphibians with moist skin.
F|A whale is a fish.|false|A whale breathes air with lungs and feeds its babies milk, so it is a mammal.
C|Which plant does not grow flowers?|fern|daisy#sunflower#apple tree|Ferns make spores, not flowers. Daisies, sunflowers and apple trees all have flowers.
C|Sam sorted animals into "has wings" and "no wings". Which animal goes in "has wings"?|bat|worm#snail#goldfish|Bats have wings, even though they are mammals.
C|A class counted animals in the school garden. Which animal did they find most often?|ant|woodlouse#worm#snail|The table shows 25 ants, more than any other animal.|@count
C|Which of these is true of all mammals?|They feed their babies milk.|They all live on land.#They all have four legs.#They all have wings.|All mammals feed their babies milk. Whales live in the sea and humans walk on two legs.
C|Which pair of animals are both invertebrates?|worm and beetle|snake and snail#frog and ant#bat and spider|Worms and beetles have no backbone. Snakes, frogs and bats are vertebrates.
F|Every animal that lives in water is a fish.|false|Many water animals are not fish, such as whales (mammals), frogs (amphibians) and crabs (invertebrates).
C|What does this bar chart show?|More minibeasts were found under logs.|More minibeasts were found on the open grass.#The same number were found in both places.#No minibeasts were found.|The bar for under logs reaches 18. The bar for open grass only reaches 6.|@logs
C|Which question would sort a bird from a bat?|Does it have feathers?|Can it fly?#Does it have wings?#Does it have eyes?|Birds and bats can both fly and both have wings. Only birds have feathers.
C|Mia wants to find out which minibeasts live in her garden. What would make her results more reliable?|Look in several places on different days.|Look once in one spot.#Only count the biggest minibeasts.#Guess how many there are.|Looking more than once, in more places, gives a truer picture of what lives there.
` },

  { key: 'keys', unit: 'living', name: 'Classification keys',
    hint: 'Start at the top of the key. Answer each question yes or no and follow that line.',
    pics: {
      legs: () => key({ q: 'Does it have 8 legs?', yes: 'spider', no: 'beetle' }),
      bugs: () => key({ q: 'Does it have legs?', yes: { q: 'Does it have 6 legs?', yes: 'ant', no: 'spider' }, no: { q: 'Does it have a shell?', yes: 'snail', no: 'worm' } }),
      birds: () => key({ q: 'Does it have feathers?', yes: 'owl', no: { q: 'Does it have fur?', yes: '?', no: 'snake' } }),
      facts: () => table({ head: ['Animal', 'Legs', 'Wings'], rows: [['ant', '6', 'no'], ['bee', '6', 'yes'], ['spider', '8', 'no'], ['woodlouse', '14', 'no']] }),
    },
    data: `
C|What is a classification key used for?|to sort and name living things|to open a door#to measure temperature#to time a race|A key asks yes or no questions to sort living things and find their names.
C|Use the key. An animal has 6 legs. What is it?|beetle|spider#worm#snail|It does not have 8 legs, so follow No. That leads to beetle.|@legs
C|Use the key. An animal has 8 legs. What is it?|spider|beetle#ant#fly|It has 8 legs, so follow Yes. That leads to spider.|@legs
F|A good key question can be answered with yes or no.|true|Key questions have two answers, yes or no, so each living thing goes one way.
C|Which is the best question for a key?|Does it have wings?|Is it nice?#Is it the best animal?#Do you like it?|A key needs questions everyone answers the same way. Liking something is an opinion.
C|Use the key. This animal has no legs and no shell. What is it?|worm|snail#ant#spider|No legs, then no shell, leads to worm.|@bugs
C|Use the key. This animal has no legs but it has a shell. What is it?|snail|worm#ant#spider|No legs, then yes to a shell, leads to snail.|@bugs
C|Use the key. This animal has legs, but not 6 of them. What is it?|spider|ant#snail#worm|Yes to legs, then no to 6 legs, leads to spider.|@bugs
C|Which question would split a daisy from a fern?|Does it have flowers?|Is it green?#Does it have leaves?#Is it a plant?|Both are green plants with leaves, but only the daisy has flowers.
C|Which question would split a fish from a frog?|Does it have scales?|Does it live in water?#Does it have eyes?#Is it an animal?|Fish have scales. Frogs have smooth, moist skin. Both can live in water.
F|"Is it big?" is a good question for a key.|false|Big is not exact, so people could disagree. A key needs a question with a clear yes or no answer.
C|Which animal could go in the box marked "?"|fox|robin#lizard#trout|The box is for an animal with no feathers but with fur. A fox has fur.|@birds
C|Use the key. Which animal has no feathers and no fur?|snake|owl#robin#parrot|No feathers, then no fur, leads to snake.|@birds
C|A key asks "Does it have a backbone?" Which animal goes down the No side?|jellyfish|shark#owl#tortoise|Jellyfish have no backbone. Sharks, owls and tortoises are vertebrates.
C|A key asks "Does it have 6 legs?" Which pair would both go down the Yes side?|bee and ladybird|spider and ant#bee and spider#woodlouse and ant|Bees and ladybirds are insects with 6 legs. Spiders have 8 and woodlice have 14.
C|Which question would split a penguin from an eagle?|Can it fly?|Does it have feathers?#Does it lay eggs?#Does it have a beak?|Both are birds with feathers, beaks and eggs. Eagles can fly, but penguins cannot.
F|A finished key ends with each living thing in its own box.|true|A finished key names each living thing separately, so no two end in the same box.
C|Use the table. Which question would sort the bee from all the others?|Does it have wings?|Does it have 6 legs?#Does it have legs?#Does it have 8 legs?|Only the bee has wings. The ant also has 6 legs, so that question would not work.|@facts
C|Use the table. Which animal is the only one with 8 legs?|spider|ant#bee#woodlouse|The table shows 8 legs only for the spider.|@facts
C|Why do scientists use keys?|to identify living things they do not know|to make animals move#to find out how old animals are#to keep animals as pets|A key helps you work out the name of an unknown living thing from its features.
` },

  { key: 'environments', unit: 'living', name: 'Changing environments',
    hint: 'Think about what living things need: food, water and shelter. Does the change take these away or give more?',
    pics: {
      butterflies: () => barChart({ labels: ['2022', '2023', '2024', '2025'], values: [40, 32, 20, 12], axis: 'Butterflies counted', step: 10, max: 40 }),
    },
    data: `
C|Which of these helps wildlife?|planting trees|dropping litter#cutting down hedges#polluting rivers|Trees give animals food and shelter.
C|What is a habitat?|the place where a living thing lives|a type of food#an animal's baby#a kind of weather|A habitat gives a living thing the food, water and shelter it needs.
F|Litter can harm animals.|true|Animals can get trapped in litter or eat it by mistake.
C|What is a nature reserve for?|protecting wildlife|building houses#parking cars#making roads|Nature reserves keep habitats safe so plants and animals can live there.
C|What can happen to animals when the trees in a wood are cut down?|They lose their homes.|They get more food.#They grow bigger.#Nothing changes.|Cutting down trees takes away shelter and food for many animals.
C|Which change to an environment happens naturally?|a river flooding after heavy rain|building a car park#making a new road#building a factory|Floods can happen without people causing them.
F|A pond can dry up in a hot summer.|true|Hot, dry weather makes water evaporate, so ponds can shrink or dry up.
C|Which action would help hedgehogs in gardens?|leaving a gap under the fence|putting down slug pellets#sweeping away every leaf#blocking every gap|Gaps let hedgehogs travel between gardens to find food.
C|How can pollution in a river affect fish?|It can make them ill or kill them.|It helps them grow.#It gives them more food.#It makes the water cleaner.|Pollution poisons the water that fish live and breathe in.
F|Building houses on a meadow can mean fewer wildflowers there.|true|Building covers the land where the wildflowers grew.
C|Why do some birds fly to warmer countries for the winter?|There is less food for them here in winter.|They want to see new places.#They cannot fly in the cold.#Their nests melt.|In winter there are fewer insects and other foods here, so some birds move to find food.
C|What pattern does the bar chart show?|The number of butterflies went down each year.|The number went up each year.#The number stayed the same.#There were most butterflies in 2025.|Each bar is shorter than the one before, from 40 down to 12.|@butterflies
C|How many fewer butterflies were counted in 2025 than in 2022?|28|8#12#40|In 2022 there were 40 and in 2025 there were 12. 40 take away 12 is 28.|@butterflies
C|Which human activity can make the air dirty?|burning fuel in cars|planting trees#riding a bike#walking to school|Car engines burn fuel and give out fumes that pollute the air.
C|A farmer sprays a crop to kill insects. What could happen to birds that eat insects?|They may have less food.|They will have more food.#They will grow faster.#Nothing will happen to them.|Fewer insects means less food for birds that eat insects.
C|Which change would help frogs in a park?|digging a new pond|filling in the pond#cutting all the long grass#adding more paths|Frogs need water to lay their eggs, and ponds give them a habitat.
F|All changes to an environment are bad for living things.|false|Some changes help, such as planting hedges or making a pond.
C|Ali wants to find out if a new pond has brought more frogs to his garden. What should he do?|Count the frogs before and after the pond is dug.|Count the frogs only once.#Ask a friend to guess.#Count the fish in the pond.|Comparing counts from before and after shows whether the number changed.
C|Why are hedges between fields good for wildlife?|They give food, shelter and safe paths for animals.|They stop rain from falling.#They keep all animals out.#They make the fields bigger.|Hedges give berries, nesting places and hidden paths from one place to another.
C|Short grass in a park is changed into a wildflower patch. Which animals are likely to increase?|bees and butterflies|fish and crabs#camels#no animals at all|Wildflowers give nectar and pollen, which bees and butterflies feed on.
` },

  { key: 'digestion', unit: 'animals', name: 'The digestive system',
    hint: 'Food goes in this order: mouth, oesophagus, stomach, small intestine, large intestine.',
    pics: {
      sugar: () => barChart({ labels: ['Whole sugar lump', 'Crushed sugar lump'], values: [90, 30], axis: 'Time to dissolve (seconds)', step: 20, max: 100 }),
    },
    data: `
C|Where does digestion begin?|mouth|stomach#large intestine#heart|Food is first broken down by your teeth and saliva in your mouth.
C|Which tube carries food from your mouth to your stomach?|oesophagus|small intestine#windpipe#large intestine|The oesophagus, or food pipe, squeezes food down to the stomach.
C|What does saliva do?|It makes food soft and wet so it is easy to swallow.|It cools your food down.#It makes your teeth grow.#It turns food into blood.|Saliva wets food and starts to break it down.
F|The stomach churns food and mixes it with digestive juices.|true|Stomach muscles squeeze food and mix it with acid and juices.
C|Which organ is not part of the digestive system?|lungs|stomach#small intestine#oesophagus|Lungs are for breathing, not digesting food.
C|Where does most of the goodness from food pass into the blood?|small intestine|large intestine#mouth#oesophagus|The small intestine is very long, and nutrients pass from it into the blood.
F|Your teeth start breaking food into smaller pieces.|true|Chewing breaks food up so it is easier to swallow and digest.
C|What happens in the large intestine?|Water is taken out of the leftover food.|Food is chewed.#Food is swallowed.#Saliva is made.|The large intestine takes in water. What is left leaves the body as waste.
C|Which part does food reach straight after the stomach?|small intestine|oesophagus#mouth#large intestine|The order is mouth, oesophagus, stomach, small intestine, large intestine.
C|Which part does food reach straight after the mouth?|oesophagus|stomach#small intestine#large intestine|After you swallow, food goes down the oesophagus to the stomach.
C|Why is the small intestine so long?|It gives lots of space for goodness from food to pass into the blood.|It makes food move faster.#It makes you feel hungry.#It stores food for weeks.|Its great length gives food time and space to be taken into the blood.
F|The oesophagus is part of the breathing system.|false|The oesophagus carries food. The windpipe (trachea) carries air.
C|What is the job of the digestive system?|to break down food so the body can use it|to pump blood#to help you breathe#to hold your body up|Digestion breaks food into tiny parts that the body can take in and use.
C|Zara tests how chewing helps. She puts a whole cracker in one cup of water and a crushed cracker in another. What must she keep the same?|the amount of water in each cup|whether the cracker is crushed#nothing at all#the name on each cup|Only the thing being tested (crushed or whole) should change. The water must be the same.
C|In Zara's test, which cracker do you predict will break up first?|the crushed cracker|the whole cracker#both at the same time#neither of them|Smaller pieces give water more surface to work on, just like chewed food.
C|Which part of the body mixes food with acid?|stomach|mouth#large intestine#oesophagus|The stomach makes acid that helps break down food and kill germs.
C|What leaves the body as waste after digestion?|the parts of food that could not be digested|blood#saliva#air|What the body cannot use passes out of the large intestine as waste.
C|Which list is in the right order?|mouth, oesophagus, stomach, small intestine, large intestine|mouth, stomach, oesophagus, small intestine, large intestine#mouth, oesophagus, stomach, large intestine, small intestine#mouth, small intestine, stomach, oesophagus, large intestine|Food goes down the oesophagus to the stomach, then through the small intestine and finally the large intestine.
F|Digestion breaks food into tiny parts that can pass into the blood.|true|Once food is broken down small enough, it passes from the small intestine into the blood.
C|What does this bar chart show?|The crushed lump dissolved faster.|The whole lump dissolved faster.#Both took the same time.#Sugar does not dissolve.|The crushed lump took 30 seconds and the whole lump took 90. Smaller pieces break down faster, which is why we chew.|@sugar
` },

  { key: 'teeth', unit: 'animals', name: 'Teeth',
    hint: 'Incisors cut, canines tear, molars grind and chew.',
    pics: {
      drinks: () => table({ head: ['Drink (1 glass)', 'Sugar'], rows: [['water', '0 g'], ['milk', '10 g'], ['orange juice', '20 g'], ['cola', '35 g']] }),
    },
    data: `
C|Which teeth are used for biting and cutting?|incisors|molars#canines#premolars|Incisors are the flat, sharp teeth at the front of your mouth.
C|Which teeth are pointed and used for tearing?|canines|incisors#molars#premolars|Canines are the pointed teeth next to the incisors.
C|Which teeth are the largest, flat ones at the back for grinding food?|molars|incisors#canines#front teeth|Molars are big and flat for grinding and chewing.
F|You should brush your teeth twice a day.|true|Brushing in the morning and before bed removes food and germs.
C|What causes tooth decay?|sugary food and drinks|drinking water#brushing your teeth#visiting the dentist|Germs on teeth turn sugar into acid, which makes holes in teeth.
C|Where are your incisors?|at the front of your mouth|at the very back#under your tongue#in your cheeks|Incisors are at the front, ready to bite into food.
F|A dog has sharp canines for tearing meat.|true|Meat eaters have large canines to grip and tear food.
C|What are the first set of teeth that children have called?|milk teeth|adult teeth#wisdom teeth#molars|Children have 20 milk teeth, which fall out and are replaced by adult teeth.
C|What is plaque?|a sticky layer of germs on teeth|a type of tooth#a toothbrush#a filling|Plaque turns sugar into acid, which damages teeth.
C|A sheep eats only grass. Which teeth does it need most?|flat teeth for grinding|sharp teeth for tearing meat#no teeth at all#tusks for digging|Plant eaters grind tough plants with flat teeth.
F|Most adults have 32 teeth.|true|A full adult set is 32 teeth, including 4 wisdom teeth.
C|How does fluoride toothpaste help teeth?|It makes teeth stronger.|It feeds the germs.#It makes teeth grow longer.#It adds sugar.|Fluoride helps the hard outside of teeth resist acid.
C|Which drink is kindest to teeth?|water|cola#fruit squash#milkshake|Water has no sugar and no acid.
C|Use the table. Which drink would be worst for teeth?|cola|water#milk#orange juice|Cola has the most sugar, 35 g in one glass.|@drinks
C|Use the table. How much more sugar does cola have than orange juice?|15 g|10 g#20 g#35 g|35 g take away 20 g is 15 g.|@drinks
C|A lion has large canines. What does this tell you about what it eats?|It eats meat.|It eats only plants.#It eats only fruit.#It does not eat.|Large canines are for catching and tearing meat.
C|Which animal has teeth mostly for grinding plants?|cow|tiger#shark#wolf|Cows eat grass and grind it with flat teeth.
C|Why should you visit the dentist?|to check your teeth for decay early|to make your teeth grow longer#to swap milk teeth for adult teeth#to get sweets|A dentist can spot and treat problems before they get worse.
C|Kai puts an eggshell in cola for a week to see what drinks do to teeth. Why use eggshell?|It is hard, like the outside of a tooth.|It is a soft food.#It is a type of sugar.#It floats on cola.|Eggshell is a good model because it is hard like tooth enamel.
C|Kai also puts an eggshell in water. What should he compare at the end?|how damaged each eggshell is|the colour of the cups#how much he likes cola#the weather each day|Comparing the shells shows which drink did more damage.
` },

  { key: 'foodchains', unit: 'animals', name: 'Food chains',
    hint: 'A food chain starts with a plant. The arrow points to the animal that does the eating.',
    pics: {
      fox: () => chain(['grass', 'rabbit', 'fox']),
      hawk: () => chain(['leaf', 'caterpillar', 'blue tit', 'sparrowhawk']),
      owl: () => chain(['grass seeds', '?', 'owl']),
      ladybirds: () => table({ head: ['Week', 'Greenfly', 'Ladybirds'], rows: [['1', '80', '2'], ['2', '50', '6'], ['3', '20', '10']] }),
    },
    data: `
C|In this food chain, what does the rabbit eat?|grass|fox#other rabbits#meat|The arrow goes from the grass to the rabbit, so the rabbit eats the grass.|@fox
C|What does the arrow in a food chain mean?|is eaten by|eats#lives with#is bigger than|The arrow points from the food to the animal that eats it.
C|What does every food chain start with?|a green plant|a meat eater#an animal#water|Green plants make their own food using sunlight, so they start every chain.
C|What is a producer?|a plant that makes its own food|an animal that hunts#an animal that is eaten#a dead animal|Plants produce food using sunlight, so they are called producers.
F|A fox is a predator.|true|A predator hunts other animals for food.
C|Which is the predator in this food chain?|fox|rabbit#grass#none of them|The fox hunts and eats the rabbit.|@fox
C|What is an animal that is hunted for food called?|prey|predator#producer#plant|Prey are animals that are hunted and eaten by predators.
C|In this food chain, what eats the blue tit?|sparrowhawk|caterpillar#leaf#nothing|The arrow from the blue tit points to the sparrowhawk.|@hawk
C|Which is the producer in this food chain?|leaf|caterpillar#blue tit#sparrowhawk|The leaf is part of a plant, which makes its own food.|@hawk
C|Which animal could fill the gap in this food chain?|mouse|cow#eagle#oak tree|A mouse eats seeds and an owl eats mice.|@owl
C|What would happen to foxes if all the rabbits died?|They would have less food.|They would have more food.#Nothing would change.#They would start eating grass.|Rabbits are food for foxes, so foxes would go hungry or have to find other food.
C|What is a herbivore?|an animal that eats only plants|an animal that eats only meat#an animal that eats plants and meat#a plant|Herbivores, such as cows and rabbits, eat only plants.
C|Which animal is an omnivore?|brown bear|cow#lion#caterpillar|Brown bears eat berries, roots and fish, so they eat plants and animals.
C|Use the table. What happened to the greenfly as the ladybirds increased?|They went down.|They went up.#They stayed the same.#They turned into ladybirds.|Greenfly fell from 80 to 20 while ladybirds rose from 2 to 10.|@ladybirds
C|Use the table. What is the best explanation for the results?|Ladybirds eat greenfly.|Greenfly eat ladybirds.#The ladybirds scared the greenfly away.#The roses ate the greenfly.|Ladybirds are predators of greenfly, so more ladybirds means fewer greenfly.|@ladybirds
C|If all the foxes in this food chain disappeared, what would probably happen to the grass?|There would be less grass.|There would be more grass.#The grass would turn into rabbits.#Nothing would happen.|With no foxes, more rabbits would survive, and more rabbits would eat more grass.|@fox
F|In a food chain, the arrow points from the animal that eats to its food.|false|It points the other way: from the food to the animal that eats it.
C|Which food chain is written correctly?|grass → zebra → lion|lion → zebra → grass#zebra → grass → lion#grass → lion → zebra|It starts with the plant, and each arrow points to the eater.
C|What is the top predator in: seaweed → winkle → crab → gull?|gull|crab#winkle#seaweed|The gull is at the end of the chain. Nothing in this chain eats it.
C|Why should scientists count animals more than once when studying a food chain?|Numbers can change from day to day.|One count is always perfect.#It makes the chart look bigger.#Animals never move.|Counting several times gives more reliable results.
` },
];
