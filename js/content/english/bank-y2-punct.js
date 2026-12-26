// Year 2 punctuation and vocabulary questions. Same line format as bank-y4-grammar.js.

export const Y2_PUNCTUATION = [
  { key: 'capitals-stops', name: 'Capital letters and full stops',
    hint: "A sentence starts with a capital letter and often ends with a full stop. Names, days and the word I also need capital letters.",
    data: `
C|Which sentence is written correctly?|The dog is big.|the dog is big.#The dog is big#the Dog is big.|It starts with a capital and ends with a full stop.
C|Which word needs a capital letter?|monday|apple#table#garden|Days of the week start with a capital.
C|Which is written correctly?|My name is Ben.|My name is ben.#my name is Ben.#My Name is ben.|Names need a capital letter.
W|Tap the word that needs a capital letter.|*the* cat sat on a mat.|A sentence starts with a capital letter.
F|Every sentence starts with a capital letter.|true|This shows where it begins.
C|Which mark ends this sentence? We went home|a full stop|a comma#an apostrophe#a question mark|It tells us something.
W|Tap the word that needs a capital letter.|My friend *sam* is kind.|Sam is a name.
C|Which sentence is written correctly?|I like to swim.|i like to swim.#I like to swim#i Like to swim.|The word I is always a capital.
W|Tap the word that needs a capital letter.|We live in *london* now.|London is the name of a place.
C|Which one is correct?|On Friday I saw Tom.|On friday I saw Tom.#On Friday i saw Tom.#on Friday I saw tom.|Friday, I and Tom all need capitals.
F|The word "i" on its own should be a small letter.|false|It is always a capital I.
G|Tap where the full stop goes.|The sun is hot^ We sit in the shade.|The first sentence ends after hot.
C|Which word needs a capital letter?|july|month#summer#week|Months start with a capital.
G|Tap where the full stop goes.|I have a new bike^ It is red.|The first sentence ends after bike.
C|How many sentences are here? The cat ran. The dog ran. They hid.|three|one#two#four|Count the full stops.
C|Which is written correctly?|The bus is late. We will walk.|the bus is late. we will walk.#The bus is late we will walk#The bus is late. we will walk.|Each sentence needs a capital and a full stop.
W|Tap the word that needs a capital letter.|Today *i* am very happy.|I is always a capital.
F|A full stop can go at the end of a command.|true|For example: Sit down.
G|Tap where the full stop goes.|My mum cooks^ I help her stir.|The first sentence ends after cooks.
C|Which word needs a capital letter in "we went to france in may"?|we, france and may|only we and may#only france#only may and in|A sentence start, a country and a month.
` },

  { key: 'question-exclamation', name: 'Question marks and exclamation marks',
    hint: "A question mark ends a question. An exclamation mark ends a sentence that shows strong feeling or surprise.",
    data: `
C|Which mark ends this? Where is the cat___|a question mark|a full stop#a comma#an apostrophe|It is asking something.
C|Which mark ends this? What a huge cake___|an exclamation mark|a question mark#a comma#an apostrophe|It shows surprise.
C|Which mark ends this? Can I have a drink___|a question mark|a comma#an exclamation mark#an apostrophe|It asks for something.
C|Which sentence is correct?|Are you ready?|Are you ready.#are you ready?#Are you ready,|A question ends with a question mark.
F|"Who is at the door" should end with a question mark.|true|It is asking something.
C|Which sentence needs a question mark?|Why are you sad|I am very sad#Sit with me#The sun is out|It starts with Why and asks.
C|Which sentence is correct?|How cold it is!|How cold it is?#How cold it is,#how cold it is!|It shows strong feeling.
F|A question ends with an exclamation mark.|false|It ends with a question mark.
C|Which mark ends this? How funny that was___|an exclamation mark|a question mark#a comma#an apostrophe|It shows strong feeling and does not ask.
C|Which word often starts a question?|When|The#My#Sit|When asks about time.
C|Which sentence is a question?|Did you see the fox?|You saw the fox.#What a lovely fox!#Look at the fox.|It asks something.
C|Which sentence would shout a warning?|Look out!|Look out?#Look, out#look out|An exclamation mark shows it is urgent.
C|Which mark ends this? Do you like carrots___|a question mark|a full stop#a comma#an exclamation mark|It asks a question.
F|"What a great goal!" shows strong feeling.|true|The exclamation mark shows excitement.
C|Which sentence is correct?|Is it time for tea?|Is it time for tea.#is it time for tea?#Is it time for tea!|It asks, so it needs a question mark.
W|Tap the word that shows this is a question.|*Where* did you put it?|Where asks about a place.
C|Which sentence is wrong?|I am seven years old?|Are you seven?#What a big party!#Who is that?|It tells something, so it needs a full stop.
G|Tap where the question mark goes.|Is it raining^ I need my coat.|The question ends after raining.
G|Tap where the exclamation mark goes.|What a mess^ We must tidy up.|The strong feeling ends after mess.
C|Which pair is correct?|Where are you? I am here.|Where are you. I am here?#Where are you! I am here?#where are you? i am here.|The first asks and the second tells.
` },

  { key: 'list-commas', name: 'Commas in lists',
    hint: "Use commas to separate things in a list. Do not put a comma before the word and at the end of the list.",
    data: `
C|Which sentence uses commas correctly?|I like jam, ham and eggs.|I like, jam ham and eggs.#I like jam ham, and eggs.#I, like jam ham and eggs.|A comma goes between the first two things.
G|Tap where the comma goes.|I have apples^ pears and plums.|Separate the things in the list.
G|Tap where the comma goes.|Sam has a cat^ a dog and a fish.|Separate the pets.
C|Which sentence is correct?|We saw lions, tigers and bears.|We saw lions tigers, and bears.#We, saw lions tigers and bears.#We saw lions tigers and, bears.|A comma goes after lions.
F|Commas help to separate things in a list.|true|This stops the words running together.
G|Tap where the comma goes.|The flag is red^ white and blue.|Separate the colours.
C|Which mark separates things in a list?|a comma|a full stop#a question mark#an apostrophe|Lists use commas.
C|Which sentence needs a comma?|I packed socks hats and boots.|I packed socks and boots.#I packed my big bag.#I packed it all.|There are three things in the list.
G|Tap where the comma goes.|She can hop^ skip and jump.|Separate the actions.
C|Where does the comma go? We need eggs milk and flour.|after eggs|after need#after and#after flour|It comes between eggs and milk.
C|Which sentence is correct?|The sky was grey, dull and cold.|The sky was, grey dull and cold.#The sky was grey dull and, cold.#The sky, was grey dull and cold.|A comma goes between the describing words.
F|You need a comma after every word in a sentence.|false|Commas only go where they are needed.
G|Tap where the comma goes.|I need a pen^ a ruler and a rubber.|Separate the things.
C|How many commas are needed? Tom Ali Ben and Jo came.|two|none#one#three|One after Tom and one after Ali.
G|Tap where the comma goes.|At the zoo we fed goats^ sheep and hens.|Separate the animals.
C|Which list is written correctly?|a bun, a cake and a tart|a bun a cake, and a tart#a, bun a cake and a tart#a bun a cake and a, tart|A comma goes after the first thing.
C|Which sentence has two commas in the right places?|I like red, green, blue and pink.|I like, red green, blue and pink.#I like red green blue, and, pink.#I, like red, green blue and pink.|Commas go after red and green.
F|In "I saw a fox, a hen and a pig", the comma is in the right place.|true|It splits the first two animals.
G|Tap where the comma goes.|The frog is small^ green and wet.|Separate the describing words.
C|Which sentence does not need a comma?|I have a cat and a dog.|I have a cat a dog and a fish.#I ate soup bread and fruit.#We sang danced and clapped.|There are only two things.
` },

  { key: 'apostrophes', name: 'Apostrophes',
    hint: "An apostrophe can show missing letters, as in do not and don't. It can also show that something belongs to someone, as in Sam's hat.",
    data: `
C|What is the short form of "do not"?|don't|do'nt#dont'#do'not|The apostrophe takes the place of the o.
C|What is the short form of "I am"?|I'm|Im'#I'am#Iam|The apostrophe takes the place of the a.
C|Which shows the hat belongs to Sam?|Sam's hat|Sams hat#Sams' hat#Sam hat's|Add an apostrophe and s.
C|What is the short form of "cannot"?|can't|ca'nt#cant'#can'ot|The apostrophe shows missing letters.
C|What does "isn't" mean?|is not|is now#it is not#is no one|The apostrophe stands for o.
F|An apostrophe can show that letters are missing.|true|For example, we've means we have.
C|Which is correct?|the dog's bone|the dogs bone'#the dog bone's#the' dogs bone|The bone belongs to one dog.
C|What is the short form of "did not"?|didn't|did'nt#didnt'#di'dnt|The apostrophe takes the place of the o.
C|What does "we'll" mean?|we will|we well#we all#well done|The apostrophe stands for wi.
C|What is the short form of "it is"?|it's|its'#i'ts#itis|The apostrophe stands for the i.
W|Tap the word with a missing apostrophe.|*Toms* bike is new.|The bike belongs to Tom.
F|"The cats tail" needs no apostrophe.|false|It should be the cat's tail.
W|Tap the word with a missing apostrophe.|We *cant* go out now.|It should be can't.
C|Which sentence is correct?|Mum's car is blue.|Mums' car is blue.#Mums car is blue.#Mum car's is blue.|The car belongs to Mum.
C|What does "she's happy" mean?|she is happy|she has happy#she was happy#she his happy|The apostrophe stands for the i.
C|Which sentence uses an apostrophe correctly?|The girl's coat is wet.|The girls coat' is wet.#The girl coat's is wet.#The girls coat is we't.|The coat belongs to the girl.
F|A word that only means more than one, like "apples", needs an apostrophe.|false|Plurals do not need one.
C|What is the short form of "they are"?|they're|their#there#theyr'e|The apostrophe takes the place of the a.
C|Which shows the toy belongs to the baby?|the baby's toy|the babys toy#the babies toy#the baby toy's|Add an apostrophe and s.
C|Which word is a short form?|you'll|your#yellow#yell|You'll means you will.
` },
];

export const Y2_VOCABULARY = [
  { key: 'word-endings', name: 'Word endings',
    hint: "Endings can change a word. -ful means full of, -less means without, -er means more, -est means the most, and -ly tells how.",
    data: `
C|What does "hopeful" mean?|full of hope|without hope#more hope#a small hope|-ful means full of.
C|What does "careless" mean?|without care|full of care#more care#the most care|-less means without.
C|Which word means "more tall"?|taller|tallest#tall#tallful|-er means more.
C|Which word means "the most fast"?|fastest|faster#fastly#fastful|-est means the most.
C|Which word means "in a quick way"?|quickly|quicker#quickest#quickful|-ly tells us how.
F|"Painless" means without pain.|true|-less means without.
C|Which word fills the gap? A bag with lots of uses is very ___.|useful|useless#usely#user|-ful means full of.
C|Which word means "full of colour"?|colourful|colourless#colouring#coloured|-ful means full of.
C|Which word means "without a home"?|homeless|homeful#homely#homer|-less means without.
C|Which word fills the gap? A mouse is ___ than a cow.|smaller|small#smallest#smally|We are comparing two animals.
C|Which word fills the gap? Jo is the ___ child in the class.|tallest|taller#tall#tallly|Of all the children, she is the most tall.
F|"Slowly" means in a slow way.|true|-ly tells us how.
C|What is the right spelling of "happy" with -er?|happier|happyer#happiier#happer|Change y to i.
C|What is the right spelling of "big" with -est?|biggest|bigest#bigist#biggist|Double the g.
C|What is the right spelling of "nice" with -ly?|nicely|nicly#niceley#niccely|Keep the e and add -ly.
C|Which word means the opposite of "helpful"?|helpless|helper#helped#helping|-less changes the meaning.
C|What does "joyful" mean?|full of joy|without joy#less joy#a joy maker|-ful means full of.
F|"The softest" means the most soft.|true|-est means the most.
C|Which word fills the gap? Please speak ___.|softly|softness#softest#soft less|-ly tells us how to speak.
C|Which word means "without any fear"?|fearless|fearful#fearly#feared|-less means without.
` },

  { key: 'compound-words', name: 'Compound words',
    hint: "A compound word is made by joining two words, such as sun and flower to make sunflower.",
    data: `
C|Which is a compound word?|football|banana#yellow#jumping|Foot and ball make football.
C|Which words make "sunflower"?|sun and flower|sun and flow#sunf and lower#son and flour|Two words are joined.
C|What word is made from "star" and "fish"?|starfish|fishstar#starry#fishing|Join them in order.
C|Which word goes with "rain" to make a compound word?|coat|soft#jump#slow|Raincoat.
C|Which is a compound word?|bedroom|window#garden#pencil|Bed and room make bedroom.
F|"Rainbow" is made of two words.|true|Rain and bow.
C|What word is made from "tooth" and "brush"?|toothbrush|brushtooth#toothy#brushing|Join them in order.
C|Which word goes with "snow" to make a compound word?|man|red#run#quick|Snowman.
C|Which is a compound word?|butterfly|flying#kitten#dinner|Butter and fly make butterfly.
C|Which words make "playground"?|play and ground|play and round#plays and grounds#pay and ground|Two words are joined.
F|"Happy" is a compound word.|false|It is not made of two words.
C|What word is made from "cup" and "cake"?|cupcake|cakecup#cups#caking|Join them in order.
C|Which word goes with "book" to make a compound word?|shelf|green#soft#loud|Bookshelf.
C|Which is a compound word?|seaside|season#sandal#swimming|Sea and side make seaside.
C|Which word goes before "ball" to make a game?|basket|happy#under#tiny|Basketball.
C|Which words make "handbag"?|hand and bag|hand and beg#hang and bag#had and bag|Two words are joined.
F|"Postman" is made of "post" and "man".|true|The two words are joined.
C|Which is not a compound word?|monkey|pancake#lighthouse#birthday|Monkey is one word.
C|What word is made from "lady" and "bird"?|ladybird|birdlady#lady bud#ladybed|Join them in order.
C|Which word goes with "fire" to make a compound word?|work|cold#tall#green|Firework.
` },

  { key: 'homophones', name: 'Words that sound the same',
    hint: "Some words sound the same but are spelt differently and mean different things, such as sea and see.",
    data: `
C|Which word fills the gap? I can ___ a boat.|see|sea#sae#seigh|See is what your eyes do.
C|Which word fills the gap? We swam in the ___.|sea|see#seee#sey|The sea is water.
C|Which word fills the gap? The ___ is shining.|sun|son#sunn#sonn|The sun is in the sky.
C|Which word fills the gap? Sit ___ by me.|here|hear#heer#hier|Here means this place.
C|Which word fills the gap? I can ___ music.|hear|here#heer#herr|Hear is what your ears do.
F|"Two" is the number after one.|true|Too and to mean other things.
C|Which word fills the gap? I have ___ hands.|two|to#too#tow|Two is a number.
C|Which word fills the gap? We are going ___ the park.|to|too#two#tow|To shows where we are going.
C|Which word fills the gap? The soup is ___ hot.|too|to#two#tow|Too means more than is good.
C|Which word fills the gap? Put the box over ___.|there|their#they're#thier|There means that place.
C|Which word fills the gap? The boys found ___ shoes.|their|there#they're#thier|Their means belonging to them.
C|Which word fills the gap? The sky is ___.|blue|blew#bloo#blu|Blue is a colour.
C|Which word fills the gap? The wind ___ hard.|blew|blue#bloo#blewe|Blew is what the wind did.
F|"Night" and "knight" sound the same.|true|A knight wore armour. Night is dark.
C|Which word fills the gap? A buzzing ___ sat on the flower.|bee|be#bea#beee|A bee is an insect.
C|Which word fills the gap? Our team ___ the match.|won|one#wun#wan|Won is the past of win.
C|Which word fills the gap? I ___ the answer.|knew|new#nue#knewe|Knew is the past of know.
C|Which word fills the gap? Please ___ your name.|write|right#rite#wright|Write is to make words.
C|Which word fills the gap? Turn ___ at the shop.|right|write#rite#wright|Right is a direction.
F|"Sun" and "son" mean the same thing.|false|A son is a boy child. The sun is in the sky.
` },

  { key: 'same-opposite', name: 'Same and opposite meanings',
    hint: "Some words mean nearly the same, such as big and large. Some mean the opposite, such as hot and cold.",
    data: `
C|Which word means nearly the same as "big"?|large|tiny#short#thin|Large means big.
C|What is the opposite of "hot"?|cold|warm#dry#soft|Cold is the other way.
C|Which word means nearly the same as "happy"?|glad|sad#cross#tired|Glad means happy.
C|What is the opposite of "up"?|down|over#near#out|Down is the other way.
F|"Small" and "little" mean nearly the same.|true|Both mean not big.
C|Which word means nearly the same as "quick"?|fast|slow#late#still|Fast means quick.
C|What is the opposite of "open"?|shut|wide#new#clean|Shut is the other way.
C|Which word means nearly the same as "shout"?|yell|whisper#sleep#smile|Yell means shout.
C|What is the opposite of "wet"?|dry|damp#cold#muddy|Dry has no water.
C|Which word means nearly the same as "start"?|begin|stop#end#rest|Begin means start.
F|"Early" is the opposite of "late".|true|They mean the other way round.
C|What is the opposite of "full"?|empty|heavy#big#round|Empty has nothing in it.
C|Which word means nearly the same as "nice"?|kind|cruel#nasty#rude|Kind means nice.
C|What is the opposite of "old"?|new|grey#slow#long|New means not old.
C|Which word means nearly the same as "tired"?|sleepy|lively#hungry#busy|Sleepy means tired.
C|What is the opposite of "loud"?|quiet|noisy#sharp#strong|Quiet means not loud.
C|Which word means nearly the same as "tiny"?|very small|very large#very old#very fast|Tiny is very small.
F|"Hard" and "soft" mean the same.|false|They are opposites.
C|What is the opposite of "brave"?|scared|strong#bold#proud|Scared is the other way.
C|Which word means nearly the same as "look"?|peep|shout#jump#listen|Peep means to look quickly.
` },
];
