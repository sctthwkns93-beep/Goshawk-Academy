// Reading comprehension: original passages written for this app, 10 questions each (6 first
// written 9 Dec 2026, 4 more added 19 Dec 2026 so each passage can be a 10 question lesson).
// Paragraphs are separated by a blank line. In poems, each line of a verse is on its own line.
// Question lines: skill|C|question|right answer|wrong1#wrong2#wrong3|explanation
//             or: skill|F|statement|true or false|explanation
// Skills: find (find information), vocab (words and phrases), infer (read between the lines),
// predict (what happens next), summary (main idea).
// Question IDs come from the passage ID and the line number, so only replace lines in place.
import { READING_Y2 } from './reading-y2.js';
import { READING_Y3 } from './reading-y3.js';
import { READING_Y6 } from './reading-y6.js';
import { shuffle } from '../maths/games.js';

export const SKILL_HINTS = {
  find: 'Look back at the text. The answer is written there.',
  vocab: 'Find the words in the text and read the sentence around them.',
  infer: 'Think about the clues in the text. The answer is not written in exactly those words.',
  predict: 'Think about what the characters have said and done so far.',
  summary: 'Think about the whole text, not just one part.',
};

const TYPES = { story: 'Story', info: 'Information', poem: 'Poem' };

const RAW = [
  // ---------------- Year 4 ----------------
  { key: 'lighthouse', year: 4, type: 'story', title: 'The Lighthouse Cat', text: `
Every evening, as the sun sank into the sea, Old Tom climbed the hundred and twelve steps of Carrick Point lighthouse. Behind him, tail held high like a flag, came Pepper, his grey cat.

Tom had kept the light for forty years. He polished the great glass lamp until it sparkled, and he wound the clockwork that made the beam turn. Pepper's job, as far as anyone could tell, was to sit on the warm window ledge and watch the boats.

One stormy night in November, the wind howled so loudly that Tom did not hear the bell ringing in the harbour. But Pepper did. She leapt from the ledge, hissed at the window and scratched at Tom's boot until he looked up.

Far below, a small fishing boat was drifting towards the rocks. Its engine had failed, and its lights had gone out.

Tom grabbed his torch and flashed a signal to the coastguard. Within twenty minutes, a lifeboat had towed the fishing boat safely into the harbour.

The next morning, the fishermen brought Pepper a whole mackerel. She ate every bit of it, then curled up on the ledge and slept until teatime.`,
    questions: `
find|C|How many steps did Tom climb each evening?|one hundred and twelve|one hundred#forty#twenty|The first paragraph says he climbed a hundred and twelve steps.
find|F|The fishing boat sank on the rocks.|false|A lifeboat towed it safely into the harbour.
vocab|C|"Tail held high like a flag" suggests that Pepper was...|proud and confident|frightened#tired#hungry|A cat holding its tail up high looks proud and happy.
infer|C|Why did Tom not hear the bell ringing in the harbour?|The wind was too loud.|He was asleep.#He was polishing the lamp.#He was down at the harbour.|The text says the wind howled so loudly that Tom did not hear it.
infer|C|How did Pepper help to save the fishing boat?|She made Tom notice that something was wrong.|She swam out to the boat.#She rang the harbour bell.#She called the coastguard.|Pepper scratched at Tom's boot until he looked up.
summary|C|Which sentence best sums up the story?|A cat helps her owner to save a boat in a storm.|A fisherman catches a mackerel.#An old man builds a new lighthouse.#A cat gets lost in a storm.|The main event is Pepper helping Tom to save the boat.
find|F|Pepper heard the bell that Tom missed.|true|Tom did not hear the bell ringing in the harbour, but Pepper did.
find|C|How long had Tom kept the light?|forty years|twelve years#twenty years#one hundred years|The second paragraph says he had kept the light for forty years.
vocab|C|"Far below" tells us that the fishing boat was...|a long way down from the lighthouse|right next to the lighthouse#high up on the cliff#inside the harbour|Tom was at the top of the lighthouse, looking down at the sea.
infer|C|Why did the fishermen bring Pepper a mackerel?|to thank her for helping to save the boat|because Tom asked them to#because she had caught it first#because it was her birthday|Pepper made Tom notice the boat, so the fishermen were grateful.
` },

  { key: 'kite', year: 4, type: 'story', title: 'The Lost Kite', text: `
Sami had made the kite himself. It was shaped like a dragon, with green tissue paper scales and a long tail of red ribbons. On Saturday morning, he carried it up Beacon Hill with his sister, Leah.

At the top, the wind was strong and gusty. Sami let out the string, and the dragon swooped into the sky. It twisted and dived, its ribbons streaming behind it.

Then, with a sharp snap, the string broke.

The dragon soared over the hedge, over the stream and over the old barn, until it was just a speck above Mr Patel's orchard.

Sami's eyes stung. He had spent two whole weeks making that kite.

"Come on," said Leah, grabbing his hand. "Dragons always land somewhere."

They searched the orchard for nearly an hour. At last, Leah spotted a flash of red in the tallest apple tree. Mr Patel fetched his ladder and climbed up carefully. When he came down, the dragon was in his hand. One wing was torn, but the rest of it was fine.

"Nothing that a bit of glue won't fix," said Mr Patel, smiling.`,
    questions: `
find|C|What shape was Sami's kite?|a dragon|a bird#a fish#a diamond|The first paragraph says it was shaped like a dragon.
find|C|Where did the kite land?|in an apple tree|on the old barn#in the stream#on Beacon Hill|Leah spotted it in the tallest apple tree in the orchard.
vocab|C|"Sami's eyes stung." This tells us that Sami was...|close to crying|very excited#feeling sleepy#cross with Leah|Your eyes sting when you are about to cry.
infer|C|Why was Sami so upset when the kite flew away?|He had spent a long time making it.|It belonged to Leah.#It had cost a lot of money.#Mr Patel would be cross.|He had spent two whole weeks making it.
infer|C|What does Leah's reply tell us about her?|She is trying to cheer her brother up.|She is cross with Sami.#She wants to go home.#She thinks the kite is silly.|She grabs his hand and says dragons always land somewhere.
predict|C|What will Sami most likely do next?|Mend the torn wing with glue.|Throw the kite away.#Make a kite shaped like a fish.#Climb the apple tree.|Mr Patel says a bit of glue will fix it.
find|C|What was the dragon's tail made of?|red ribbons|green tissue paper#string#feathers|The first paragraph says it had a long tail of red ribbons.
vocab|C|"Just a speck" means the kite looked...|very small and far away|torn and broken#bright and colourful#close enough to catch|Something far away looks as small as a speck.
find|F|Both wings of the kite were torn.|false|The text says one wing was torn, but the rest of it was fine.
infer|C|What kind of person is Mr Patel?|kind and helpful|grumpy and rude#lazy#careless|He fetches his ladder, climbs up for the kite and smiles at Sami.
` },

  { key: 'bookcase', year: 4, type: 'story', title: 'The Door Behind the Bookcase', text: `
When Ella went to stay with Grandad, she always slept in the little room at the top of the house. It had a sloping ceiling, a squeaky bed and a tall bookcase full of dusty old books.

On the first night of the holidays, Ella couldn't sleep. She switched on her torch and ran it along the shelves. Then she noticed something strange. One book, a fat red atlas, was sticking out further than the others.

She pulled it. With a soft click, the whole bookcase swung forward like a door.

Behind it was a narrow cupboard. Inside, there was a wooden box with a brass lock, and on the lid someone had carved two letters: E.H.

Ella's heart thumped. E.H. were her initials too.

In the morning, she showed the box to Grandad. He laughed and went to fetch a small key from the kitchen drawer.

"Your great grandma was called Edith Harris," he said. "She hid that box when she was about your age. I haven't seen it for fifty years."

Slowly, Ella turned the key.`,
    questions: `
find|C|Where did Ella sleep at Grandad's house?|in the little room at the top of the house|in the kitchen#in Grandad's room#in the cupboard|The first sentence tells us.
find|C|What made the bookcase swing open?|pulling the red atlas|pushing the bed#turning a key#knocking on the wall|She pulled the atlas and the bookcase swung forward.
vocab|C|"Ella's heart thumped." This shows that she felt...|excited and nervous|bored#sleepy#calm|A thumping heart shows strong feelings like excitement.
infer|C|Why did Ella's heart thump when she saw the letters?|They were the same as her own initials.|They were written in red.#She could not read them.#The box was locked.|The text says E.H. were her initials too.
find|F|Grandad had never seen the box before.|false|He says he has not seen it for fifty years, so he had seen it before.
predict|C|What is most likely to happen next?|Ella will open the box and look inside.|Ella will put the box back without opening it.#Grandad will throw the box away.#Ella will go home.|She is slowly turning the key in the lock.
find|C|Where did Grandad keep the key to the box?|in the kitchen drawer|under the bed#in the cupboard#in his pocket|He went to fetch a small key from the kitchen drawer.
vocab|C|"With a soft click" describes...|a small, quiet sound|a loud bang#a bright light#a strong smell|Soft means quiet, and a click is a short, small sound.
infer|C|Why did Grandad laugh when Ella showed him the box?|He was pleased to see something he remembered.|He thought Ella was being silly.#He did not believe her.#He knew the box was empty.|He knew the box and had not seen it for fifty years.
summary|C|Which title would also suit this story?|Great Grandma's Secret Box|The Squeaky Bed#Grandad's Kitchen#Ella Goes Home|The story is about finding the box Edith Harris hid.
` },

  { key: 'hedgehogs', year: 4, type: 'info', title: 'Hedgehogs', text: `
Hedgehogs are small, prickly mammals found in gardens, parks and hedgerows across Britain. An adult hedgehog has around 5,000 to 7,000 spines on its back. Each spine is a hollow hair made stiff with keratin, the same material as your fingernails.

Hedgehogs are nocturnal, which means they sleep during the day and come out at night. After dark, they snuffle through leaves looking for food. Their favourite meals are beetles, caterpillars and earthworms. A hedgehog may travel up to two kilometres in a single night.

When a hedgehog is frightened, it rolls into a tight ball. Its spines point outwards, which makes it very hard for a predator such as a badger to attack.

In winter, there is not enough food for hedgehogs to eat. Instead, they hibernate, usually from about November until March. During hibernation, a hedgehog's heart slows right down and its body becomes cold.

You can help hedgehogs by leaving a small gap at the bottom of your fence so they can travel between gardens. A shallow dish of water helps too. Never give a hedgehog milk, because it can make them very poorly.`,
    questions: `
find|C|When are hedgehogs most active?|at night|in the morning#at lunchtime#all day long|They are nocturnal and come out at night.
vocab|C|What does "nocturnal" mean?|awake at night and asleep in the day|living in hedges#eating insects#sleeping all winter|The text explains the word straight after it.
find|C|Which of these is one of a hedgehog's favourite foods?|beetles|milk#apples#bread|Their favourite meals are beetles, caterpillars and earthworms.
find|C|What does a hedgehog do when it is frightened?|rolls into a tight ball|runs up a tree#hides in water#makes a loud noise|The third paragraph tells us.
infer|C|Why does a gap at the bottom of a fence help hedgehogs?|They can move between gardens to find food.|It keeps badgers out.#It gives them somewhere to hibernate.#It lets in more light.|Hedgehogs travel a long way at night looking for food.
summary|C|What is the main purpose of this text?|to give information about hedgehogs|to tell a story about a hedgehog#to persuade you to buy a hedgehog#to explain how to build a fence|It is full of facts about hedgehogs.
find|C|How far can a hedgehog travel in one night?|up to two kilometres|up to two metres#up to twenty kilometres#up to two hundred kilometres|The second paragraph says up to two kilometres in a single night.
vocab|C|In this text, "hibernate" means...|to sleep through the winter|to hunt at night#to roll into a ball#to build a fence|Hedgehogs hibernate from about November until March, when there is little food.
find|F|A shallow dish of water is better for hedgehogs than milk.|true|The text says water helps, but milk can make hedgehogs very poorly.
infer|C|Why are you unlikely to see a hedgehog in your garden in January?|It is hibernating.|It only comes out in summer.#It has moved to the park.#It is too busy eating beetles.|Hedgehogs usually hibernate from about November until March.
` },

  { key: 'romans', year: 4, type: 'info', title: 'The Romans in Britain', text: `
In AD 43, a Roman army of around 40,000 soldiers landed on the south coast of Britain. The Emperor Claudius wanted to add Britain to the Roman Empire, which already stretched across much of Europe.

Not everyone welcomed the Romans. Around AD 60, Boudicca, queen of the Iceni tribe, led a huge rebellion. Her warriors burned the Roman towns of Colchester, London and St Albans before they were finally defeated.

The Romans changed Britain in many ways. They built long, straight roads so that soldiers could march quickly from place to place. They built towns with shops, temples and public baths. The baths in the city of Bath can still be visited today.

In the north, the Emperor Hadrian ordered a great stone wall to be built across the country. Hadrian's Wall was about 117 kilometres long, with forts along it where soldiers kept watch.

The Romans stayed in Britain for nearly 400 years. Around AD 410, the soldiers were called home to defend Rome itself. But many things they left behind, such as roads, towns and even some of our words, are still part of Britain today.`,
    questions: `
find|C|In which year did the Roman army land in Britain?|AD 43|AD 60#AD 410#AD 117|The first sentence gives the year.
find|C|Who was Boudicca?|queen of the Iceni tribe|a Roman emperor#a Roman soldier#Hadrian's sister|The second paragraph tells us.
infer|C|Why did the Romans build straight roads?|so soldiers could travel quickly|because they had no maps#to grow crops beside them#to stop people leaving|The text says so soldiers could march quickly from place to place.
vocab|C|In this text, "rebellion" means...|a fight against the people in charge|a long journey#a type of road#a celebration|Boudicca's warriors fought against the Romans who ruled them.
find|F|The Romans left Britain around AD 410.|true|The text says that around AD 410 the soldiers were called home.
summary|C|Which heading would best suit the third paragraph?|How the Romans changed Britain|Boudicca's rebellion#Leaving Britain#Building a wall|The paragraph is about roads, towns and baths.
find|C|Which emperor ordered a wall to be built in the north?|Hadrian|Claudius#Boudicca#Caesar|The fourth paragraph tells us it was the Emperor Hadrian.
find|C|How long did the Romans stay in Britain?|nearly 400 years|about 40 years#exactly 117 years#over 1,000 years|The last paragraph says they stayed for nearly 400 years.
vocab|C|"Called home to defend Rome itself." Here "defend" means...|protect from attack|build again#leave behind#travel to|The soldiers went home to keep Rome safe.
infer|F|Boudicca's rebellion made the Romans leave Britain.|false|Her warriors were defeated, and the Romans stayed for hundreds of years more.
` },

  { key: 'storm', year: 4, type: 'poem', title: 'The Storm', text: `
The clouds rolled in like grumbling bears,
The trees bent low to say their prayers,
The wind went racing down the lane
And rattled every windowpane.

Then crack! The sky split, white and bright,
And thunder boomed with all its might.
The rain came drumming on the roof,
A thousand horses, hoof on hoof.

But by the morning, all was still.
A rainbow rested on the hill,
The puddles shone like silver plates,
And blackbirds sang on garden gates.`,
    questions: `
vocab|C|"The clouds rolled in like grumbling bears." This line is a...|simile|question#list#rhyme|It compares the clouds to bears using the word like.
find|C|What did the wind rattle?|every windowpane|the garden gates#the roof#the trees|The fourth line tells us.
vocab|C|Which word in the second verse is a sound word?|boomed|bright#roof#might|Boomed describes the sound of thunder.
infer|C|"A thousand horses, hoof on hoof" describes the sound of...|heavy rain on the roof|horses in a field#people running#the wind in the trees|The line before is about rain drumming on the roof.
find|C|Which two words rhyme in the poem?|still and hill|bright and roof#rain and might#bears and lane|They end two lines next to each other in the last verse.
summary|C|How does the mood change in the last verse?|from wild and noisy to calm and peaceful|from happy to sad#from calm to stormy#it does not change|By morning all is still, with a rainbow and birdsong.
find|C|What rested on the hill in the morning?|a rainbow|a cloud#a horse#a blackbird|The second line of the last verse tells us.
vocab|C|"The puddles shone like silver plates" means the puddles were...|bright and shiny|dirty and muddy#cracked and broken#very deep|Silver plates are shiny, so the puddles were shining in the light.
infer|C|"The trees bent low to say their prayers" shows that the wind was...|very strong|warm and gentle#very quiet#about to stop|Only a strong wind could make trees bend so low.
summary|C|Which title would also suit the poem?|Before and After the Storm|A Thousand Horses#Spring Flowers#A Day at the Beach|The poem tells of the storm and then the calm morning after.
` },

  // ---------------- Year 5 ----------------
  { key: 'attic', year: 5, type: 'story', title: 'The Map in the Attic', text: `
The attic smelled of dust and old newspapers. Rain drummed against the skylight as Kit dragged a heavy trunk into the circle of torchlight.

"Mum said to look for the Christmas decorations," muttered her brother Jonah, sneezing. "Not to go treasure hunting."

Kit ignored him. The trunk was covered in faded stickers from faraway places: Lisbon, Zanzibar, Cape Town. Inside, beneath a moth-eaten jumper, lay a folded sheet of thick yellow paper.

It was a map. Someone had drawn it by hand in brown ink, and Kit recognised the place at once. There was the village green, the church with its crooked spire and the stream that ran behind their garden. But on the far side of Hollow Wood, where Kit knew there was nothing but brambles, the map showed a small square labelled 'The Old Ice House'. Beside it was a cross.

"Jonah," Kit whispered. "Look at the handwriting."

Jonah leaned closer, and his eyes widened. The loops and curls were exactly like those on the birthday cards they received every year from Great Uncle Alfred, the sailor who had travelled the world and never settled down.

"He grew up in this house," said Jonah slowly. "Before Grandma did."

Downstairs, the front door banged and Mum called up the stairs. "Have you found those decorations yet?"

Kit folded the map carefully and slid it inside her jumper.

"Nearly!" she called back. Then she turned to Jonah. "Tomorrow," she said, "we're going to Hollow Wood."

Jonah opened his mouth to argue, then closed it again. Even he could see that this was more exciting than tinsel.`,
    questions: `
find|C|Why had Kit and Jonah gone into the attic?|to look for the Christmas decorations|to find a map#to hide from the rain#to look for Great Uncle Alfred|Jonah reminds Kit what Mum asked them to do.
vocab|C|"Moth-eaten" describes the jumper as...|full of small holes|brand new#brightly coloured#much too small|Moths eat small holes in wool.
infer|C|How did Kit know that the map showed her village?|She recognised the green, the church and the stream.|The village name was written on it.#Jonah told her.#Mum had shown it to her before.|The fourth paragraph lists the places she recognised.
infer|C|Who most likely drew the map?|Great Uncle Alfred|Mum#Grandma#Jonah|The handwriting matches his birthday cards, and he grew up in the house.
infer|C|Why did Kit hide the map inside her jumper?|She wanted to keep it secret for now.|She was cold.#It was wet from the rain.#Mum had asked her to.|She answers "Nearly!" to Mum and says nothing about the map.
predict|C|What will Kit and Jonah most likely do next?|search near the Old Ice House in Hollow Wood|give the map to Mum#put the map back in the trunk#post the map to Great Uncle Alfred|Kit says they are going to Hollow Wood tomorrow.
find|C|What was the weather like while Kit and Jonah were in the attic?|rainy|sunny#snowy#foggy|Rain drummed against the skylight.
vocab|C|"Faded stickers" are stickers that have...|lost their colour over time|just been stuck on#been drawn by hand#fallen off|Faded means the colour has become paler with age.
infer|C|What do the stickers on the trunk suggest about its owner?|They had travelled to faraway places.|They collected stickers as a hobby.#They had never left the village.#They worked in a shop.|The stickers are from Lisbon, Zanzibar and Cape Town, and Great Uncle Alfred travelled the world.
find|F|Jonah wanted to go treasure hunting from the start.|false|At first he reminds Kit that they were only meant to find the decorations.
` },

  { key: 'mist', year: 5, type: 'story', title: 'Signal Lost', text: `
The mist came down so suddenly that Priya almost walked into the back of her dad.

"Stop," he said quietly. "Stay right next to me."

Ten minutes earlier, the top of the mountain had been bathed in sunshine. Now the path in front of them had vanished into a thick grey cloud. Priya could hear sheep somewhere nearby, but she couldn't see them.

Dad took out his phone and frowned. "No signal," he said. "And the battery is nearly flat."

Priya felt her stomach tighten. She looked down at her boots, then at the narrow path, then at the steep slope beside it. Everything looked the same.

Then she remembered the lesson Mrs Okafor had given before the school trip to the Lake District. Priya unzipped the side pocket of her rucksack and pulled out a small plastic compass and a folded map in a waterproof case.

"We came up from the car park on the north side," she said, trying to keep her voice steady. "So if we follow the path heading north, we should get back down."

Dad looked at her in surprise. Then he smiled. "Go on then, navigator. Show me."

Priya laid the map flat on a rock and turned it until the arrow on the compass lined up with north. Step by careful step, they followed the path down. Every few minutes, Priya checked the compass again.

After half an hour, the mist began to thin. Below them, like a picture appearing on a screen, the car park came into view. Their small blue car was waiting exactly where they had left it.

"I think," said Dad, putting an arm around her shoulders, "you'd better carry the map from now on."`,
    questions: `
find|C|What was the weather like before the mist came down?|sunny|snowy#windy and wet#dark and stormy|The top had been bathed in sunshine ten minutes earlier.
find|C|Why couldn't Dad use his phone to help?|There was no signal and the battery was low.|He had left it in the car.#It was broken.#Priya had dropped it.|Dad says there is no signal and the battery is nearly flat.
vocab|C|"Priya felt her stomach tighten." This shows she felt...|worried|hungry#bored#excited|A tight stomach is a sign of feeling nervous or worried.
infer|C|Where had Priya learnt to use a map and compass?|in a lesson at school|from her dad#from a book#on a website|She remembers Mrs Okafor's lesson before the school trip.
infer|C|Why did Dad call Priya "navigator"?|She was leading the way using the map.|She was driving the car.#She was good at climbing.#She was looking for the sheep.|A navigator is the person who finds the way.
summary|C|Which sentence best sums up the story?|Priya uses what she has learnt to guide her dad down a mountain.|Priya and her dad are rescued by a helicopter.#Priya forgets her map and phones for help.#Priya goes on a school trip to the Lake District.|Priya's map and compass skills get them safely back to the car.
find|C|Where did Priya keep the compass and map?|in the side pocket of her rucksack|in her coat pocket#in the car#in Dad's pocket|She unzipped the side pocket of her rucksack and pulled them out.
vocab|C|"The path in front of them had vanished" means the path...|could no longer be seen|had been washed away#was blocked by sheep#had become very steep|The thick mist hid the path from view.
infer|C|Why did Priya try to keep her voice steady?|She did not want to show she was frightened.|She had a sore throat.#She did not want to scare the sheep.#Dad had told her to be quiet.|Her stomach had tightened with worry, but she wanted to sound calm.
predict|C|What will probably happen on their next walk?|Priya will carry the map.|Dad will leave the compass at home.#They will not take a map.#Mrs Okafor will lead the way.|Dad says she had better carry the map from now on.
` },

  { key: 'penalty', year: 5, type: 'story', title: 'The Penalty', text: `
There were thirty seconds left on the clock, and the score was one each.

Noor stood on the edge of the penalty area with her hands on her knees, trying to catch her breath. This was the cup final. Her whole family was somewhere in the crowd, and so was half the school.

Then it happened. Her teammate Jess raced towards goal and was tripped by a defender. The referee blew her whistle and pointed at the spot.

Penalty.

Everyone looked at Noor. She was the team captain, and the captain always took the penalties. But last week, in a practice match, she had blasted one high over the crossbar, and the memory of everyone's groans still made her cheeks burn.

"You can do this," said Jess, limping over. "Just pick a corner and don't change your mind."

Noor placed the ball on the white spot. The goalkeeper was enormous, bouncing on her toes and stretching out her arms as if she wanted to fill the whole goal. The crowd fell silent. Somewhere, a dog barked.

Noor took four steps back. She chose the bottom left corner. Her heart was hammering so hard she was sure the goalkeeper could hear it.

She ran up and struck the ball.

The goalkeeper dived the right way. For one terrible moment, Noor thought she had saved it. But the ball skidded under her fingertips, kissed the inside of the post and rolled into the net.

The crowd exploded. Noor's teammates piled on top of her, and somewhere in the noise she could hear her little brother shouting her name over and over again.

Later, holding the trophy, Noor found Jess on the bench with an ice pack on her ankle.

"Bottom left," Noor grinned. "I didn't change my mind."`,
    questions: `
find|C|What was the score just before the penalty?|one each|two nil#nil all#two one|The first sentence gives the score.
find|C|Why was the penalty given?|Jess was tripped by a defender.|Noor was pushed.#The goalkeeper picked up the ball outside the area.#The ball hit a defender's hand.|The third paragraph tells us.
infer|C|Why did Noor feel nervous about taking the penalty?|She had missed one in practice the week before.|She had never taken a penalty.#She was injured.#Her family was not watching.|The memory of missing still made her cheeks burn.
vocab|C|"The crowd exploded" means that the crowd...|cheered very loudly|ran away#fell silent#left the ground|It is a way of describing a sudden, huge noise.
vocab|C|Why does the writer mention that "somewhere, a dog barked"?|to show how quiet the crowd had become|to show a dog was on the pitch#to show that Noor liked dogs#to show the match was over|A single bark could be heard because everyone was silent.
infer|C|What does Noor's last line show?|She followed Jess's advice.|She was angry with Jess.#She wanted to take another penalty.#She changed her mind at the last second.|Jess told her to pick a corner and not change her mind.
find|C|Who usually took the team's penalties?|the captain|the goalkeeper#Jess#the coach|The text says the captain always took the penalties.
vocab|C|"The memory... still made her cheeks burn." This shows Noor felt...|embarrassed|cold#angry with Jess#sleepy|Your cheeks go red and hot when you remember something embarrassing.
find|F|The goalkeeper dived the wrong way.|false|She dived the right way, but the ball skidded under her fingertips.
infer|C|Why was Jess limping?|She hurt her ankle when she was tripped.|She kicked the post.#She was tired from running.#Noor stood on her foot.|Jess was tripped, and later she has an ice pack on her ankle.
` },

  { key: 'volcanoes', year: 5, type: 'info', title: 'Volcanoes', text: `
A volcano is an opening in the Earth's surface through which hot, melted rock escapes. Deep underground, the melted rock is called magma. When it bursts out above ground, it is called lava, and it can reach temperatures of over 1,000 degrees Celsius.

The Earth's outer layer, called the crust, is broken into huge pieces known as tectonic plates. These plates move very slowly, often only a few centimetres each year. Most volcanoes form near the edges of plates, where magma can rise up through cracks in the crust.

Scientists sort volcanoes into three groups. An active volcano has erupted recently and could erupt again. A dormant volcano has not erupted for a very long time, but it might in the future. An extinct volcano is not expected ever to erupt again. Arthur's Seat, a hill in the middle of Edinburgh, is what remains of an extinct volcano that last erupted around 340 million years ago.

Eruptions can be extremely dangerous. In AD 79, Mount Vesuvius in Italy erupted and buried the Roman town of Pompeii under a thick layer of ash. The town lay hidden for over 1,500 years until it was rediscovered. Today, visitors can walk along its streets and see the remains of houses, shops and bakeries.

However, volcanoes are not only destructive. Volcanic ash makes soil very fertile, so farmers often grow crops on the slopes of volcanoes. In Iceland, heat from deep underground is used to warm homes and make electricity.

Scientists who study volcanoes are called volcanologists. They measure small earthquakes, changes in the shape of the ground and the gases that escape. These clues can help them to warn people before an eruption happens.`,
    questions: `
vocab|C|What is magma?|melted rock underground|rock that has cooled down#ash from a volcano#a type of earthquake|The first paragraph explains it.
find|C|Where do most volcanoes form?|near the edges of tectonic plates|in the middle of the sea#only in hot countries#on top of mountains|The second paragraph tells us.
find|C|What type of volcano is Arthur's Seat?|extinct|active#dormant#underwater|It is the remains of an extinct volcano.
find|F|Pompeii was buried under lava from Mount Vesuvius.|false|It was buried under a thick layer of ash.
infer|C|Why do farmers sometimes grow crops near volcanoes?|The soil there is very fertile.|The ground is always warm.#There is less rain.#It is cheaper to build there.|Volcanic ash makes the soil fertile, so crops grow well.
summary|C|What is the main point of the last paragraph?|Scientists study volcanoes so they can warn people.|Volcanoes are good for farming.#Pompeii was buried by ash.#Iceland uses volcanic heat.|It describes what volcanologists measure and why.
find|F|Tectonic plates often move only a few centimetres each year.|true|The second paragraph says the plates move very slowly, often only a few centimetres each year.
vocab|C|In this text, a "dormant" volcano is one that...|has not erupted for a long time but might again|is erupting right now#will never erupt again#is under the sea|The third paragraph explains the three groups.
find|C|How is heat from underground used in Iceland?|to warm homes and make electricity|to cook food in the street#to melt snow on mountains#to make ash for farms|The fifth paragraph tells us.
infer|C|The writer says volcanoes are "not only destructive". This means...|they can be helpful as well as harmful|they are never dangerous#they only destroy towns#they are all extinct|The paragraph goes on to describe fertile soil and heat for homes.
` },

  { key: 'honeybees', year: 5, type: 'info', title: 'The Honeybee', text: `
Inside a busy beehive in summer, there may be as many as 50,000 honeybees. Each one has a job to do, and together they work like a single team.

Every hive has one queen. She is the largest bee and the mother of almost every bee in the hive. In summer, she can lay up to 2,000 eggs in a single day. The eggs are laid in tiny six-sided wax cells called a honeycomb.

Most of the bees in the hive are worker bees, and all the workers are female. A young worker begins by cleaning cells and feeding the larvae. As she grows older, she builds honeycomb and guards the entrance. In the last part of her life, she becomes a forager, flying out to collect nectar and pollen from flowers. In summer, a worker bee usually lives for only about six weeks.

The male bees are called drones. They do not collect food, and they cannot sting. Their only job is to mate with a queen from another hive.

When a forager finds a good patch of flowers, she flies back to the hive and performs a 'waggle dance'. The direction and length of her dance tell the other bees which way to fly and how far to go.

Bees turn nectar into honey, which they store to eat during the winter, when there are no flowers. While they collect nectar, they also carry pollen from flower to flower. This helps plants to make seeds and fruit. Without bees, many of the foods we eat, such as apples, cherries and strawberries, would be much harder to grow.

Sadly, bee numbers have fallen in many places. You can help by planting flowers such as lavender and foxgloves, and by leaving a corner of your garden a little wild.`,
    questions: `
find|C|How many queens live in a hive?|one|two#hundreds#none|The second paragraph says every hive has one queen.
find|C|What are male bees called?|drones|workers#queens#foragers|The fourth paragraph tells us.
vocab|C|In this text, a "forager" is a bee that...|flies out to collect food|guards the entrance#lays eggs#cleans the cells|Foragers collect nectar and pollen from flowers.
find|C|What is the purpose of the waggle dance?|to show other bees where to find flowers|to scare away wasps#to keep the hive warm#to welcome the queen|It tells the other bees which way to fly and how far to go.
infer|C|Why do bees store honey?|so they have food when there are no flowers|to feed only the drones#to make the hive smell nice#to build honeycomb|They store it to eat during the winter.
summary|C|Why does the writer think bees matter to people?|They help plants to make the fruit we eat.|They make the hive very busy.#They can sting predators.#They dance in the hive.|Without bees, many foods would be harder to grow.
find|C|How many eggs can a queen lay in one summer day?|up to 2,000|up to 50,000#up to 200#up to 20|The second paragraph says up to 2,000 eggs in a single day.
find|F|Drones cannot sting.|true|The fourth paragraph says drones do not collect food and cannot sting.
infer|C|Which job is a very young worker bee most likely to do?|cleaning cells and feeding the larvae|collecting nectar from flowers#guarding the entrance#laying eggs|A young worker begins by cleaning cells and feeding the larvae.
vocab|C|Leaving a corner of your garden "a little wild" means...|letting plants grow naturally without tidying|letting wild animals live there#making it very windy#pulling up every weed|Untidy corners let wild flowers grow, which helps bees.
` },

  { key: 'nighttrain', year: 5, type: 'poem', title: 'The Night Train', text: `
Through the sleeping countryside
The night train hurries on,
Past fields of silver moonlight
Where the cows and sheep have gone.

Its windows glow like lanterns,
A string of golden beads,
It whistles at the level crossing,
It rumbles through the reeds.

Inside, a baby's dreaming,
A soldier's going home,
A girl with a battered suitcase
Is writing a letter to Rome.

The guard walks down the carriage,
His footsteps soft and slow,
While mile on mile of darkness
Slips by the window's glow.

And when the dawn comes creeping
Pink across the skies,
The night train reaches the station
And the city rubs its eyes.`,
    questions: `
vocab|C|"Its windows glow like lanterns" is an example of...|a simile|a question#speech#a list|It compares the windows to lanterns using the word like.
find|C|Which of these people is NOT on the train?|a farmer|a baby#a soldier#a girl with a suitcase|The third verse lists a baby, a soldier and a girl.
infer|C|When does the train journey take place?|through the night until dawn|on a sunny afternoon#in the early evening only#at lunchtime|It travels in moonlight and arrives as dawn comes.
vocab|C|"The city rubs its eyes" makes the city sound like...|a person waking up|a busy train#a flowing river#a loud storm|People rub their eyes when they wake up.
vocab|C|Which word in the poem describes a long, low, deep sound?|rumbles|whistles#glow#creeping|The train rumbles through the reeds.
summary|C|What is the poem mainly about?|a train carrying its passengers through the night|a girl going on holiday to Rome#a soldier coming home from war#a farmer watching his cows|Each verse follows the night train on its journey.
find|C|What is the girl with the battered suitcase doing?|writing a letter to Rome|reading a book#sleeping#talking to the guard|The third verse tells us.
vocab|C|"A battered suitcase" is one that is...|old and damaged|brand new#very heavy#locked tight|Battered means knocked about and worn out.
infer|C|Why might the guard's footsteps be soft and slow?|so he does not wake the sleeping passengers|because he is very tired#because the train has stopped#because he is lost|It is night time and a baby is dreaming in the carriage.
find|C|What colour is the sky when dawn comes?|pink|silver#golden#grey|The last verse says the dawn comes creeping pink across the skies.
` },
];

function parseQuestion(line) {
  const [skill, kind, prompt, ...rest] = line.split('|');
  if (kind === 'F') return { skill, kind, prompt, answer: rest[0] === 'true', explanation: rest[1], fields: rest.length + 3 };
  return { skill, kind, prompt, answer: rest[0], wrong: (rest[1] || '').split('#'), explanation: rest[2], fields: rest.length + 3 };
}

export const PASSAGES = [...READING_Y2, ...READING_Y3, ...RAW, ...READING_Y6].map((p) => ({
  id: `english.reading.y${p.year}.${p.key}`,
  key: p.key,
  year: p.year,
  type: p.type,
  typeName: TYPES[p.type],
  title: p.title,
  text: p.text.trim(),
  poem: p.type === 'poem',
  words: p.text.trim().split(/\s+/).length,
  questions: p.questions.trim().split('\n').map(parseQuestion),
}));

export const READING_YEARS = [...new Set(PASSAGES.map((p) => p.year))].sort();
export const findPassage = (id) => PASSAGES.find((p) => p.id === id);
export const readingTopicId = (year) => `english.reading.y${year}`;

// One question for the engine, with the passage attached so it stays on screen.
export function readingQuestion(passage, i) {
  const q = passage.questions[i];
  const base = {
    id: `${passage.id}.q${i + 1}`,
    topicId: readingTopicId(passage.year),
    prompt: q.prompt,
    say: q.prompt,
    hint: SKILL_HINTS[q.skill],
    explanation: q.explanation,
    skill: q.skill,
    level: 5,
    passage: { id: passage.id, title: passage.title, text: passage.text, poem: passage.poem },
  };
  if (q.kind === 'F') return { ...base, type: 'truefalse', answer: q.answer };
  return { ...base, type: 'choice', choices: shuffle([q.answer, ...q.wrong]), answer: q.answer };
}
