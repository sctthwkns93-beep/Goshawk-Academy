// Year 3 reading passages: three stories, two information texts and a poem, 10 questions each.
// Original passages written for this app, about 140 to 170 words. Same line format as reading.js (see
// the notes there). A paragraph starting with ## is a subheading.
// Question IDs come from the passage ID and the line number, so only replace lines in place.

export const READING_Y3 = [
  { key: 'robot', year: 3, type: 'story', title: 'The Robot Who Hated Rain', text: `
Bolt was a delivery robot. Every morning he rolled through the village with parcels on his back.

Bolt had one secret. He was scared of rain. "Water makes robots rust," he told himself, and he hid in the bus shelter at the first drop.

One grey afternoon, Bolt had a parcel for Mrs Patel. Just as he reached the bus shelter, the rain began to pour.

Bolt looked at the label. It said, "Medicine. Urgent."

He looked at the puddles. He looked at the label again. Then he shut his eyes and rolled out into the rain.

Water ran down his neck and dripped off his nose. His wheels slipped on the wet hill, but Bolt did not stop.

Mrs Patel opened her door. "You are soaked!" she cried. She dried him with a fluffy towel and polished him until he gleamed.

Bolt looked in the mirror. There was not a single spot of rust.

"Perhaps," he said, "I will take the long way home."`,
    questions: `
find|C|What was Bolt's job?|delivering parcels|driving the bus#cleaning houses#mending robots|He rolled through the village with parcels on his back.
find|C|Where did Bolt hide when it rained?|in the bus shelter|in Mrs Patel's house#under a tree#behind a wall|He hid in the bus shelter at the first drop.
find|C|Why was Bolt scared of rain?|He thought it would make him rust.|He thought it would wash him away.#He did not like the noise it made.#He could not see where he was going.|He told himself that water makes robots rust.
vocab|C|The label said "Urgent". What does urgent mean?|needed quickly|easy to break#very heavy#not important|Something urgent cannot wait.
infer|C|Why did Bolt go out into the rain?|He knew Mrs Patel needed her medicine.|He wanted to play in the puddles.#He saw that the rain had stopped.#He was told off by the bus driver.|He read the label twice, then he went.
find|F|Bolt stopped halfway up the hill.|false|His wheels slipped, but he did not stop.
vocab|C|She polished him "until he gleamed". What does gleamed mean?|shone brightly|fell asleep#felt cold#laughed loudly|Things gleam when they are clean and shiny.
infer|C|Which word best describes Bolt in the rain?|brave|lazy#greedy#careless|He was scared, but he did it anyway.
predict|C|What will Bolt most likely do the next time it rains?|carry on with his deliveries|hide in the bus shelter#give up his job#ask Mrs Patel to collect parcels|He has learned that the rain did not hurt him.
summary|C|What is the story mostly about?|a robot who faces his fear to help someone|a robot who loses an important parcel in the rain#a woman who builds a robot out of rust#a village where it never stops raining|Bolt goes out in the rain to take the medicine.
` },

  { key: 'tooth', year: 3, type: 'story', title: 'The Wobbly Tooth', text: `
Noah's tooth had been wobbly for a week. Today was the school play, and Noah was the king.

"Do not fall out yet," he told it in the mirror.

The hall was packed. Noah marched on to the stage in his long red cloak. "I am the king of all the land!" he boomed.

Pop! Something small and white flew out of his mouth. It bounced twice and rolled under the throne.

Everyone gasped. Noah's face turned as red as his cloak. The next line had gone right out of his head.

Then Aisha, who was playing the knight, dropped to one knee. "Your Majesty!" she cried. "You have lost a royal jewel! I shall find it!"

She crawled under the throne and held up the tooth. The audience roared with laughter and clapped.

Noah grinned, and there was a big gap in his smile. "Brave knight," he said, "you shall have half of whatever the Tooth Fairy brings!"

It was the best line in the whole play, and nobody had written it.`,
    questions: `
find|C|Which part did Noah have in the play?|the king|the knight#the Tooth Fairy#the wizard|Noah was the king.
find|C|How long had the tooth been wobbly?|a week|a day#a month#a year|The first line tells us.
find|C|Where did the tooth end up?|under the throne|in Noah's cloak#in the audience#behind the curtain|It bounced twice and rolled under the throne.
vocab|C|"The hall was packed." What does packed mean here?|full of people|put into boxes#very quiet#locked up|There were so many people that the hall was full.
infer|C|Why did Noah's face turn red?|He was embarrassed.|He was too hot in his cloak.#He was wearing make-up.#He was angry with Aisha.|His tooth had popped out in front of everyone.
infer|C|"The next line had gone right out of his head." What had happened?|He had forgotten his words.|He had bumped his head.#He had walked off the stage.#He had lost his crown.|He could not remember what to say next.
infer|C|Why did Aisha call the tooth a royal jewel?|to make it seem like part of the play|because she thought it was a real jewel from a crown#because she wanted to keep it#to make Noah feel worse|She was helping Noah by joining in.
find|F|The audience laughed and clapped.|true|They roared with laughter and clapped.
infer|C|How do we know Noah made up his last line?|Nobody had written it.|He read it from a card.#Aisha whispered it to him.#He had practised it all week.|The last sentence tells us that nobody had written it.
summary|C|What does the story show us?|A good friend can turn a problem into fun.|You should never be in a play with a wobbly tooth.#It is best to pull out a wobbly tooth.#Kings are braver than knights.|Aisha's quick thinking saved the play.
` },

  { key: 'giant', year: 3, type: 'story', title: 'The Giant Next Door', text: `
Nobody in Little Wick had ever seen the giant. They had only heard him. Every night a deep rumble shook the cups on their shelves.

"He is growling," said the baker. "He must be angry."

"He is hungry," said the postman. "We had better stay away."

But Mina was curious. One evening she took a lantern and climbed the hill to the giant's house. The door was as tall as a church. She squeezed underneath it.

The giant lay on a stone floor with no pillow and no blanket. His feet were blue with cold. He was not growling at all. He was snoring!

Mina ran home and told everyone. The next day the whole village set to work. They stitched together old curtains, coats and sails until they had made an enormous blanket.

That night, there was no rumble. The cups stayed still.

In the morning, a basket sat in the village square. It was as big as a boat and full of shiny red apples. A note said, "Thank you. I have never slept so well."`,
    questions: `
find|C|What shook the cups every night?|a deep rumble|a strong wind#a passing train#a loud drum|A deep rumble shook the cups on the shelves.
find|C|Who thought the giant was angry?|the baker|the postman#Mina#the whole village|The baker said he must be angry.
vocab|C|"Mina was curious." What does curious mean?|wanting to find out|feeling very tired#being cross#wanting to go home|She wanted to know the truth about the giant.
find|C|How did Mina get into the giant's house?|She went under the door.|She climbed in through a window.#She used a big key.#She knocked and waited.|She squeezed underneath it.
infer|C|What was really making the noise?|the giant snoring|the giant growling#the giant's empty tummy#the giant stamping|Mina saw that he was asleep and snoring.
infer|C|Why were the giant's feet blue?|He had no blanket to keep him warm.|He had painted them to look like the sky.#He was wearing blue socks.#He had been in the sea.|He lay on a stone floor with nothing over him.
find|F|The blanket was made from old curtains, coats and sails.|true|The villagers stitched them all together.
infer|C|Why did the giant leave the apples?|to thank the village|to scare the village#to sell them#to feed his animals|His note says thank you.
predict|C|How will the village most likely feel about the giant now?|friendly|frightened#jealous#angry|They have found out that he is kind.
summary|C|What does the story teach us?|Find out the truth before you judge someone.|Blankets should always be made from old curtains.#Giants are always hungry and cross.#Apples are better than blankets.|The villagers were wrong about the giant.
` },

  { key: 'skarabrae', year: 3, type: 'info', title: 'The Village Under the Sand', text: `
In 1850, a wild storm hit the Orkney Islands in Scotland. The wind tore away the grass and sand on a hill by the sea. Underneath, people found the walls of an ancient village!

The village is called Skara Brae. It is about 5,000 years old. That makes it older than the pyramids of Egypt.

## Inside a house

Few trees grew on the islands, so the people built with stone. Even their furniture was stone. Each house had a fire in the middle, stone beds and a set of shelves. The houses were joined by covered passages, so neighbours could visit without going out in the wind.

## Daily life

The people kept cows and sheep and grew crops. They also caught fish. They made pots from clay, and pins and beads from bone.

## A mystery

After about 600 years, the people left. Nobody knows exactly why. Slowly, sand covered the empty houses and kept them safe until the storm.`,
    questions: `
find|C|What uncovered the village?|a storm|a farmer#a flood#an earthquake|A wild storm tore away the grass and sand.
find|C|About how old is Skara Brae?|5,000 years|600 years#1,850 years#500 years|The text says it is about 5,000 years old.
vocab|C|What does the word "ancient" mean?|very old|very small#very cold#very tidy|The village was built thousands of years ago.
find|C|Why did the people build with stone?|There were not many trees.|They did not like wood.#Stone was very light.#The king told them to.|Few trees grew on the islands.
find|C|What was in the middle of each house?|a fire|a bed#a well#a table|Each house had a fire in the middle.
infer|C|Why were covered passages useful?|They kept people out of bad weather.|They were used to catch fish.#They kept the cows warm.#They hid the village from view.|People could visit without going out in the wind.
find|F|The people made beads from bone.|true|They made pins and beads from bone.
find|C|Which heading tells you about food and animals?|Daily life|Inside a house#A mystery#The Village Under the Sand|That part is about cows, sheep, crops and fish.
infer|C|How did the sand help us?|It protected the houses.|It made the houses warmer.#It built new walls.#It scared the people away.|Sand covered the houses and kept them safe.
summary|C|What is this text mostly about?|a very old village and how people lived there|how to build a strong house out of sand and stone#why storms happen by the sea#the pyramids of Egypt|It tells us how Skara Brae was found and what life was like.
` },

  { key: 'octopus', year: 3, type: 'info', title: 'The Amazing Octopus', text: `
An octopus is one of the cleverest animals in the sea. It has eight arms, three hearts and blue blood. It has no bones at all.

## Arms and suckers

Each arm is covered in round suckers. They grip rocks and hold on to food. Suckers can taste things too! If an octopus loses an arm, it can grow a new one.

## Staying safe

Seals, sharks and large fish hunt octopuses. An octopus has many ways to escape:

It can change colour in less than a second to match the rocks around it.

It can squirt a cloud of dark ink to confuse its enemy.

It can squeeze its soft body through a tiny gap. The only hard part is its beak, so if the beak fits, the rest can follow.

## Clever creatures

Octopuses can solve puzzles. Some have learned to unscrew the lid of a jar to reach a crab inside. In the wild, some carry coconut shells and hide inside them, just like a suit of armour.`,
    questions: `
find|C|How many hearts does an octopus have?|three|one#two#eight|It has eight arms, three hearts and blue blood.
find|C|What can suckers do as well as grip?|taste|see#hear#sing|The text says suckers can taste things too.
find|F|An octopus can grow a new arm.|true|If it loses an arm, it can grow a new one.
find|C|Which animals hunt octopuses?|seals and sharks|crabs and snails#gulls and ducks#cats and dogs|Seals, sharks and large fish hunt them.
vocab|C|Ink can "confuse" an enemy. What does confuse mean?|make it unsure what is going on|make it feel hungry and ready to eat#help it to see better#turn it a new colour|The enemy cannot tell where the octopus is.
infer|C|Why does an octopus change colour to match the rocks?|so that it is hard to see|so that it feels warmer#so that it can sleep#so that it can swim faster|If it looks like the rocks, hunters may miss it.
find|C|What is the only hard part of an octopus?|its beak|its arms#its suckers#its head|The rest of its body is soft.
infer|C|Why can an octopus fit through a tiny gap?|It has no bones.|It has three hearts.#It has blue blood.#It is always small.|Its body is soft enough to squeeze.
infer|C|How is a coconut shell like a suit of armour?|It protects the octopus.|It is made of metal.#It is very shiny.#It helps the octopus to swim.|The octopus hides inside the hard shell.
summary|C|Which sentence best sums up the text?|Octopuses are clever and good at staying safe.|Octopuses are the biggest and strongest animals in the sea.#Octopuses only eat coconuts.#Octopuses make good pets.|It tells us how they escape and solve puzzles.
` },

  { key: 'nightgarden', year: 3, type: 'poem', title: 'The Garden at Night', text: `
When curtains close and lights go out,
The garden starts to wake.
A hedgehog shuffles through the leaves,
A frog plops in the lake.

The moon hangs like a silver plate
Above the sleeping trees.
A spider mends her tattered web
That trembles in the breeze.

An owl glides by on silent wings
And settles on the shed.
The mice all freeze. The mice all wait.
They scamper off to bed.

A fox slips past the garden gate
And sniffs the cool night air.
He leaves a trail of muddy prints
To show that he was there.

Then slowly, slowly, comes the sun
And paints the rooftops gold.
The garden folds its secrets up,
Too precious to be told.`,
    questions: `
find|C|When does the garden start to wake?|at night|at lunchtime#in the morning#after school|It wakes when the curtains close and the lights go out.
find|C|What is the moon compared to?|a silver plate|a gold coin#a white ball#a sleepy eye|The moon hangs like a silver plate.
find|C|What is the spider doing?|mending her web|catching a fly#sleeping in a tree#hiding from the owl|The spider mends her tattered web.
vocab|C|What does "tattered" mean?|torn|sticky#new#shiny|The web is torn, so she mends it.
infer|C|Why do the mice freeze?|They are afraid of the owl.|They are cold in the snow.#They are playing a game.#They have seen some food.|An owl has just landed on the shed, and owls hunt mice.
find|C|What does the fox leave behind?|muddy prints|some feathers#a bone#a silver plate|He leaves a trail of muddy prints.
vocab|C|"They scamper off to bed." What does scamper mean?|run with quick little steps|walk slowly and sadly#jump up and down#sing a soft song|Small animals scamper when they hurry.
infer|C|What does "paints the rooftops gold" tell us?|The sunlight makes the roofs look golden.|Someone is painting the houses with a big brush.#The roofs are made of real gold.#The sun is about to go down.|The sun is not really painting. It shines on the roofs.
find|F|The words "trees" and "breeze" rhyme.|true|They end with the same sound.
summary|C|What is the poem mostly about?|what happens in a garden while people sleep|how to grow flowers and trees in a small garden#a fox who is looking for a friend#why it gets dark at night|Each verse shows something that happens at night.
` },
];
