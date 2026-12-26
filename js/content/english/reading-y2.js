// Year 2 reading passages: three stories, two information texts and a poem, 10 questions each.
// Original passages written for this app, about 100 to 150 words. Same line format as reading.js (see
// the notes there). A paragraph starting with ## is a subheading.
// Question IDs come from the passage ID and the line number, so only replace lines in place.
// Not wired in yet: it is added to PASSAGES in reading.js when Year 2 is switched on.

export const READING_Y2 = [
  { key: 'mitten', year: 2, type: 'story', title: 'The Red Mitten', text: `
It was a cold, snowy day. Ella and Grandad went for a walk in the woods.

When they got home, Ella looked at her hands. "Oh no!" she said. "I have lost a mitten!"

Ella felt sad. Granny had made her red mittens.

"Put your boots back on," said Grandad. "We will find it."

They followed their footprints in the snow. They looked by the gate. They looked under the big oak tree. There was no mitten.

Then Ella saw something red on a log. It was moving!

Ella crept up and peeped. A tiny mouse was curled up inside the mitten. It was fast asleep.

"It looks so warm," whispered Ella. "The mouse can keep my mitten."

Grandad smiled. "Let's go and see Granny," he said. "I think she has some more red wool."`,
    questions: `
find|C|Who went for a walk with Ella?|Grandad|Granny#Mum#her teacher|The story starts with Ella and Grandad going for a walk.
find|C|What did Ella lose?|a mitten|a boot#a hat#a scarf|Ella says she has lost a mitten.
find|C|What was the weather like?|cold and snowy|hot and sunny#wet and windy#dark and foggy|The first line tells us.
find|F|They found the mitten under the oak tree.|false|They looked there, but the mitten was on a log.
find|C|What was inside the mitten?|a mouse|a bird#a leaf#some snow|A tiny mouse was curled up inside.
vocab|C|"Ella crept up." How did she move?|slowly and quietly|quickly and loudly#with a big jump#by skipping|To creep is to move without making a noise.
infer|C|Why did Ella whisper?|She did not want to wake the mouse.|She had lost her voice.#She was cross with Grandad.#She was telling a joke.|The mouse was fast asleep.
infer|C|How does Ella treat the mouse?|She is kind to it.|She is scared of it.#She is angry with it.#She laughs at it.|She lets the mouse keep her warm mitten.
predict|C|What do you think Granny will do next?|make a new mitten|look for the mouse#go for a swim#cut down the oak tree|Grandad thinks she has some more red wool.
summary|C|What is the story mostly about?|a girl who looks for her mitten|a mouse who gets lost#a granny who goes to the shops#a boy who builds a snowman|Ella loses her mitten and goes to find it.
` },

  { key: 'dragon', year: 2, type: 'story', title: 'Dot the Little Dragon', text: `
Dot was a little green dragon. She lived in a cave with her big brothers.

Her brothers could all blow fire. When Dot tried, only bubbles came out.

"Bubbles are no use!" laughed her brothers. Dot hid at the back of the cave.

The next day, they heard someone crying. A baby dragon was sitting by the river. He had lost his mum.

The brothers blew fire to cheer him up. The baby cried even louder.

Then Dot took a deep breath. Pop! Pop! Pop! Shiny bubbles floated over the river. The baby stopped crying. He giggled and clapped his paws.

High in the sky, his mum saw the bubbles too. She flew down and gave him a big hug.

"Well done, Dot," said her brothers. "Can you teach us to blow bubbles?"`,
    questions: `
find|C|What colour was Dot?|green|red#blue#gold|The first line says she was a little green dragon.
find|C|Where did Dot live?|in a cave|in a castle#in a tree#in a boat|She lived in a cave with her brothers.
find|C|What came out when Dot tried to blow fire?|bubbles|smoke#water#snow|Only bubbles came out.
infer|C|Why did Dot hide in the cave?|They had made her sad.|She was playing a game.#She was too hot.#She wanted to sleep.|Her brothers had laughed at her bubbles.
find|C|Where was the baby dragon sitting?|by the river|in the cave#on a hill#under a bridge|He was sitting by the river.
find|F|The fire made the baby dragon feel better.|false|He cried even louder.
vocab|C|"He giggled." What does giggled mean?|laughed|cried#shouted#coughed|To giggle is to laugh in a silly way.
infer|C|How did the baby's mum find him?|She saw the bubbles in the sky.|She heard the brothers call.#She followed his footprints.#She read a map.|She saw the bubbles and flew down.
infer|C|How do you think Dot felt at the end?|proud|lonely#cross#frightened|She helped the baby, and her brothers said well done.
summary|C|What does the story teach us?|It is good to be different.|You must never blow bubbles.#Big brothers are always right.#Dragons should live in rivers.|Dot's bubbles did what the fire could not do.
` },

  { key: 'packedlunch', year: 2, type: 'story', title: 'The Missing Lunch', text: `
Zak sat down in the school hall. He was very hungry. He opened his lunch box and gasped.

There were no sandwiches. There was no apple. There was just a hammer, a tape measure and a bag of nails!

"You cannot eat that!" said his friend Mia. She gave Zak half of her cheese roll.

Zak thought hard. That morning, there had been two blue boxes by the front door. One was his. The other was Dad's. Dad was a builder.

Just then, the hall door opened. In came Dad in his yellow hard hat. He was out of breath.

"Sorry, Zak!" he puffed. "I sat down for my break and found a jam sandwich and a toy car!"

Everyone laughed. That night, Zak stuck a big dinosaur sticker on his lunch box.`,
    questions: `
find|C|Where was Zak when he opened the box?|in the school hall|at home#in the park#on the bus|He sat down in the school hall.
find|C|What was in the box?|tools|sandwiches#books#an apple|There was a hammer, a tape measure and a bag of nails.
find|C|What did Mia give to Zak?|half of her cheese roll|all of her crisps and apple#a jam sandwich#a toy car|She shared her cheese roll with him.
vocab|C|Zak "gasped". This shows that he was...|surprised|sleepy#bored#cold|People gasp when something surprises them.
infer|C|Why did Zak have the wrong box?|The boxes looked the same.|Mia had swapped them.#He had lost his box at school.#Dad was playing a trick.|There were two blue boxes by the front door.
find|C|What is Dad's job?|a builder|a teacher#a cook#a bus driver|The story says that Dad was a builder.
infer|C|Why was Dad out of breath?|He had rushed to school.|He had been asleep.#He had eaten too much food.#He had been singing.|He rushed to bring Zak his lunch.
find|F|Dad found a toy car in the box he had.|true|He found a jam sandwich and a toy car.
infer|C|Why did Zak put a sticker on his box?|to show which box is his|to cover up a hole in the lid#to make Mia laugh#because Dad told him to|Now the two boxes will not get mixed up.
summary|C|What is the story mostly about?|a mix-up with two boxes|a trip to a building site#a boy who loves dinosaurs#a fight in the school hall|Zak and Dad took each other's boxes.
` },

  { key: 'hedgehogs', year: 2, type: 'info', title: 'Hedgehogs', text: `
Hedgehogs are small brown animals. You may find one in a garden or a wood.

## Spikes

A hedgehog has thousands of sharp spikes on its back. When it is scared, it rolls up into a tight ball. This helps to keep it safe.

## Food

Hedgehogs come out at night to look for food. They eat beetles, worms and caterpillars. They cannot see very well, so they use their noses to sniff out a meal.

## Winter

In winter there is not much food. Hedgehogs make a nest of dry leaves and go into a deep sleep. They wake up in spring.

## How you can help

Leave a pile of leaves in your garden. Put out a dish of water. Never give a hedgehog milk, because it can make it ill.`,
    questions: `
find|C|What does a hedgehog have on its back?|sharp spikes|soft feathers#a hard shell#long hair|It has thousands of sharp spikes.
find|C|What does a hedgehog do when it is scared?|It rolls into a ball.|It climbs a tree.#It runs into a pond.#It barks loudly.|Rolling up helps to keep it safe.
find|C|When do hedgehogs look for food?|at night|at lunchtime#in the morning#after school|They come out at night.
find|C|Which of these do hedgehogs eat?|worms|carrots#bread#leaves|They eat beetles, worms and caterpillars.
find|F|Hedgehogs can see very well.|false|They cannot see very well, so they use their noses.
vocab|C|"Sniff out a meal" means to find food by...|smelling|looking#listening#digging|Sniffing is what a nose does.
find|C|What do hedgehogs use to make a winter nest?|dry leaves|wet mud#small stones#old wool|They make a nest of dry leaves.
infer|C|Why do hedgehogs sleep in winter?|There is not much to eat.|They are scared of snow.#Their spikes fall out.#The nights are too short.|The text says there is not much food in winter.
find|C|Which drink should you give a hedgehog?|water|milk#juice#tea|Milk can make a hedgehog ill.
summary|C|Where would you look to find out what hedgehogs eat?|under the heading Food|under the heading Spikes#under the heading Winter#in the title|Headings tell us what each part is about.
` },

  { key: 'firestation', year: 2, type: 'info', title: 'At the Fire Station', text: `
Firefighters help to keep us safe. They work at a fire station.

## When the alarm rings

A loud alarm tells the firefighters that someone needs help. They stop what they are doing and put on their thick coats, boots and helmets. Then they jump into the fire engine. They must be very quick!

## The fire engine

A fire engine is big and red. It has a long ladder, a tank of water and lots of hoses. Blue lights flash and a siren wails. This tells other drivers to move out of the way.

## Other jobs

Firefighters do not only put out fires. They help people who are stuck in cars or in floods. They also visit schools to teach children how to stay safe.`,
    questions: `
find|C|Where do firefighters work?|at a fire station|at a big farm#at a school library#at a shop|The first part tells us.
find|C|What tells the firefighters that someone needs help?|a loud alarm|a long letter#a flag#a drum|A loud alarm rings.
find|C|What colour are the flashing lights?|blue|red#green#yellow|The text says that blue lights flash.
infer|C|Why must the firefighters be quick?|Someone may be in danger.|They want to win a big race.#Their lunch is ready.#The engine may drive away.|The alarm means that someone needs help.
vocab|C|"A siren wails." What does wails mean?|makes a loud noise|shines a bright light#sprays cold water#moves very slowly|A siren is something you hear.
find|C|Why does the fire engine have a siren?|to tell drivers to move|to wake up the firefighters#to put out the fire#to make children laugh|It tells other drivers to move out of the way.
find|F|Firefighters only put out fires.|false|They also help people in cars and floods, and visit schools.
infer|C|Why are their coats thick?|to keep out the heat|to make them look big#to help them to swim#to hide their boots|Fires are very hot.
find|C|Why do firefighters visit schools?|to teach children to stay safe|to eat their lunch in the hall#to wash the fire engine#to play football|The last part tells us.
summary|C|What is this text mostly about?|the work firefighters do|how to drive a car safely#how to build a long ladder#a day at a school|Every part tells us about firefighters and their work.
` },

  { key: 'puddles', year: 2, type: 'poem', title: 'Puddle Day', text: `
Pitter, patter, down it pours,
We don't want to stay indoors!
Coats are zipped and boots are on,
Out we run, and we are gone.

Splish and splash and splosh and splat,
Rain is dripping off my hat.
Here's a puddle, brown and wide,
One, two, three, and jump inside!

Worms are wriggling on the ground,
Snails are sliding all around.
Ducks are quacking on the lake,
What a happy noise they make!

Now the sun comes peeping through,
Half the sky is turning blue.
Home we go for soup and bread,
Muddy toes and cheeks all red.`,
    questions: `
find|C|What is the weather like at the start?|rainy|snowy#sunny#foggy|Pitter, patter, down it pours.
find|C|What do the children put on their feet?|boots|slippers#sandals#skates|Coats are zipped and boots are on.
find|C|Which word rhymes with "splat"?|hat|splash#rain#off|Splat and hat end with the same sound.
vocab|C|"Down it pours" means that it is raining...|a lot|a little#slowly#sideways|When it pours, the rain is very heavy.
find|C|What are the snails doing?|sliding around|wriggling on the ground#quacking on the lake#jumping in puddles|Snails are sliding all around.
infer|C|How do the children feel about the rain?|They enjoy it.|They are scared of it.#They are cross about it.#They do not see it.|They run outside and jump in puddles.
find|F|The puddle is brown and wide.|true|The second verse tells us.
vocab|C|"The sun comes peeping through" means that the sun...|is just starting to show|is going down#is very noisy#is hiding all day|It is coming out from behind the clouds.
find|C|What do the children eat at home?|soup and bread|fish and chips#cake and jam#eggs and toast|Home we go for soup and bread.
summary|C|What is the poem mostly about?|having fun in the rain|a duck who is lost#cooking some soup#a trip to the beach|The children play outside on a rainy day.
` },
];
