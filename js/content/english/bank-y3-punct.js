// Year 3 punctuation and vocabulary questions. Same line format as bank-y4-punct.js. Ages 7 to 8.

export const Y3_PUNCTUATION = [
  { key: 'speech', name: 'Speech marks',
    hint: 'Speech marks go around the exact words someone says. A comma, question mark or exclamation mark goes before the closing speech marks.',
    data: `
C|Which sentence has speech marks in the right place?|"I am hungry," said Ben.|"I am hungry, said Ben."#I am "hungry," said Ben.#"I am hungry, said" Ben.|Speech marks go around the words Ben says.
C|Which sentence has speech marks in the right place?|Mum said, "Put your shoes on."|"Mum said, Put your shoes on."#Mum "said, Put your shoes on."#Mum said, "Put your shoes" on.|Only the words Mum says go inside.
C|Which sentence is correct?|"Where is my hat?" asked Mia.|"Where is my hat"? asked Mia.#Where is my hat? "asked Mia."#"Where is my hat? asked Mia."|The question mark goes before the closing speech marks.
C|Which sentence is correct?|"Watch out!" shouted Sam.|"Watch out"! shouted Sam.#Watch out! "shouted Sam."#"Watch out! shouted" Sam.|The exclamation mark goes inside the speech marks.
C|Which words should go inside the speech marks? Dad said, Time for tea.|Time for tea.|Dad said#said, Time#Dad said, Time for tea.|These are the words Dad says.
C|Which words should go inside the speech marks? I can swim, said Priya.|I can swim,|said Priya#swim, said#I can swim, said Priya.|These are the words Priya says.
F|Speech marks go around the words that someone says.|true|That is what they are for.
F|The words "said Tom" go inside the speech marks.|false|Tom does not say those words aloud.
F|Speech marks are also called inverted commas.|true|They are two names for the same marks.
G|Tap where the comma goes.|Ali said^ "Look at this."|A comma goes after said, before the speech.
G|Tap where the comma goes.|Nan asked^ "Are you warm?"|A comma goes before the opening speech marks.
G|Tap where the comma goes.|The boy yelled^ "Wait for me!"|A comma goes before the opening speech marks.
C|Which mark is missing? "Can I come___" asked Leo.|?|.#!#,|Leo is asking a question.
C|Which mark is missing? "It is bedtime___" said Dad.|,|?#:#;|A comma goes before the closing marks when said follows.
C|Which mark is missing? "Help___" screamed the girl.|!|?#:#;|A scream needs an exclamation mark.
C|What goes at the start of the words someone says?|speech marks|a full stop#a question mark#an apostrophe|Speech marks open the spoken words.
C|Which sentence is correct?|The man said, "It is late."|The man said, It is late.#The man "said, It is late."#"The man said, It is late."|The spoken words are inside the marks.
C|Which sentence is correct?|"I like frogs," said Zara.|"I like frogs", "said Zara."#I like frogs, "said Zara."#"I like frogs, said Zara."|The comma sits inside the closing marks.
C|Which sentence has no speech in it?|Finn said that he was tired.|"I am tired," said Finn.#Finn said, "I am tired."#"Are you tired?" asked Finn.|It reports what Finn said without his exact words.
F|A new speaker's words start on a new line.|true|This helps the reader know who is talking.
` },

  { key: 'apostrophes', name: 'Apostrophes',
    hint: "An apostrophe shows where letters are missing, as in don't, or that something belongs to someone, as in the dog's bone.",
    data: `
C|Which is the short form of "do not"?|don't|dont'#do'nt#d'ont|The apostrophe goes where the o is missing.
C|Which is the short form of "I am"?|I'm|Im'#I'am#Iam'|The apostrophe stands for the missing a.
C|Which is the short form of "it is"?|it's|its'#i'ts#it'is|The apostrophe stands for the missing i.
C|Which is the short form of "cannot"?|can't|cant'#ca'nt#can'ot|The apostrophe stands for the missing letters.
C|Which is the short form of "we are"?|we're|wer'e#w'ere#we'are|The apostrophe stands for the missing a.
C|Which is the short form of "she will"?|she'll|shel'l#she'l#sh'ell|The apostrophe stands for the missing letters.
C|What does "they've" stand for?|they have|they will#they are#they had not|The ve comes from have.
C|What does "didn't" stand for?|did not|did it#do not#does not|The n't stands for not.
C|Which sentence is correct?|The dog's bone is big.|The dogs bone is big.#The dog's bone's' big.#The dog bone's is big.|One dog owns the bone.
C|Which sentence is correct?|I saw Ben's new bike.|I saw Bens new bike.#I saw Bens' new bike.#I saw Ben new bike's.|The bike belongs to Ben.
C|Which sentence is correct?|The cat's tail is long.|The cats tail is long.#The cat tail's is long.#The cat's' tail is long.|The tail belongs to one cat.
C|Which means "the coat that belongs to Mum"?|Mum's coat|Mums coat#Mums' coat#Mum coat's|The apostrophe comes before the s.
W|Tap the word that needs an apostrophe.|The *girls* hat is red.|The hat belongs to the girl, so it is girl's.
W|Tap the word that needs an apostrophe.|We *dont* like rain.|Don't is short for do not.
W|Tap the word that needs an apostrophe.|Look at the *birds* nest.|The nest belongs to the bird, so it is bird's.
W|Tap the word that needs an apostrophe.|I *cant* find my sock.|Can't is short for cannot.
F|"Apples" needs an apostrophe in "I ate two apples".|false|It just means more than one apple.
F|In "Sam's book", the book belongs to Sam.|true|The apostrophe and s show belonging.
F|In "isn't", the apostrophe shows a missing letter.|true|It stands for the o in not.
C|Which word is spelt correctly?|you're|youre'#yo'ure#y'oure|You're is short for you are.
` },

  { key: 'sentence-ends', name: 'Capital letters and end marks',
    hint: 'A sentence starts with a capital letter and ends with a full stop, question mark or exclamation mark. Names, places, days and months also have capital letters.',
    data: `
C|Which sentence is correct?|We went to London on Monday.|we went to London on Monday.#We went to london on Monday.#We went to London on monday.|London and Monday need capital letters.
C|Which sentence is correct?|My friend Ruby lives in Wales.|My friend ruby lives in Wales.#My Friend Ruby lives in wales.#my friend Ruby lives in Wales.|Ruby and Wales are names.
C|Which sentence is correct?|Sam and I went swimming.|Sam and i went swimming.#sam and I went swimming.#Sam And I went Swimming.|The word I is always a capital.
C|Which word needs a capital letter?|april|garden#spoon#window|April is the name of a month.
C|Which word needs a capital letter?|friday|morning#dinner#holiday|Friday is the name of a day.
C|Which word needs a capital letter?|england|country#village#river|England is the name of a country.
C|Which mark ends this? Where are you going___|?|.#!#,|It asks a question.
C|Which mark ends this? I like cheese___|.|?#,#:|It tells us something.
C|Which mark ends this? What a huge wave___|!|?#,#:|It shows surprise.
C|Which mark ends this? Can you hop___|?|.#!#;|It asks a question.
C|Which sentence is correct?|Is it time for lunch?|is it time for lunch?#Is it time for lunch.#is It time for lunch?|It starts with a capital and ends with a question mark.
C|Which sentence is correct?|How funny that was!|how funny that was!#How funny that was?#How Funny That was.|It is an exclamation.
W|Tap the word that needs a capital letter.|I met *tom* at school.|Tom is a name.
W|Tap the word that needs a capital letter.|We fly to *spain* soon.|Spain is a country.
W|Tap the word that needs a capital letter.|My birthday is in *june* this year.|June is a month.
G|Tap where the full stop goes.|The sun set^ Then it got dark.|The first sentence ends after set.
G|Tap where the full stop goes.|I was cold^ Mum gave me a scarf.|The first sentence ends after cold.
F|Days of the week start with a capital letter.|true|They are names.
F|Every noun needs a capital letter.|false|Only names of people, places, days and months do.
F|A question ends with a question mark.|true|That shows it is asking something.
` },

  { key: 'list-commas', name: 'Commas in lists',
    hint: 'In a list, put a comma between the items. The last two items are usually joined with and, with no comma.',
    data: `
C|Which sentence uses commas correctly?|I have a pen, a ruler and a rubber.|I have a pen a ruler and a rubber.#I have, a pen, a ruler and a rubber.#I have a pen, a ruler, and, a rubber.|Commas split the items in the list.
C|Which sentence uses commas correctly?|We saw cows, pigs and hens.|We saw, cows pigs and hens.#We saw cows pigs, and hens.#We, saw cows pigs and hens.|A comma goes between cows and pigs.
C|Which sentence uses commas correctly?|The flag is red, white and blue.|The flag is red white, and blue.#The flag, is red white and blue.#The flag is, red white and blue.|A comma goes between red and white.
C|Which sentence uses commas correctly?|Pack socks, shoes, shorts and a hat.|Pack, socks shoes shorts and a hat.#Pack socks shoes, shorts and, a hat.#Pack socks, shoes shorts, and a hat.|Each item before and has a comma between.
C|Which sentence uses commas correctly?|Max likes to run, jump and climb.|Max likes to run jump, and climb.#Max likes, to run jump and climb.#Max, likes to run jump and climb.|The list of actions needs a comma.
C|Which sentence uses commas correctly?|It was a cold, wet and windy day.|It was a cold wet, and windy day.#It was, a cold wet and windy day.#It was a cold wet and, windy day.|A comma goes between cold and wet.
G|Tap where the comma goes.|I like apples^ pears and plums.|A comma goes after apples.
G|Tap where the comma goes.|Bring a cup^ a plate and a fork.|A comma goes after cup.
G|Tap where the comma goes.|We played tag^ chess and cards.|A comma goes after tag.
G|Tap where the comma goes.|Her cat is small^ soft and black.|A comma goes after small.
G|Tap where the comma goes.|The bag held books^ pens and glue.|A comma goes after books.
G|Tap where the comma goes.|I saw Jay^ Nia and Leo.|A comma goes after Jay.
C|How many commas does this need? I bought milk eggs bread and jam.|2|1#3#4|Commas go after milk and eggs.
C|How many commas does this need? We need flour sugar and butter.|1|2#3#4|One comma goes after flour.
C|How many commas does this need? The box had a ball a kite a yo-yo and a top.|2|1#3#4|Commas go after ball and kite. The word and joins the last two.
F|A comma can separate items in a list.|true|It helps us read each item.
F|In "I like tea and toast", a comma is needed after tea.|false|There are only two items, joined by and.
F|A list sentence still ends with a full stop.|true|Commas only go between items.
C|What usually joins the last two items in a list?|and|but#so#if|We write and before the last item.
C|Which list is punctuated correctly?|a lion, a zebra and an ape|a lion a zebra, and an ape#a, lion a zebra and an ape#a lion a, zebra and an ape|The comma comes straight after the first item.
` },
];

export const Y3_VOCABULARY = [
  { key: 'prefixes', name: 'Prefixes',
    hint: 'A prefix is added to the start of a word and changes its meaning: un, dis and mis often mean not or wrongly, re means again, super means above, anti means against and auto means self.',
    data: `
C|Which prefix makes "happy" mean not happy?|un|re#super#auto|Unhappy means not happy.
C|Which prefix makes "agree" mean the opposite?|dis|re#auto#super|Disagree means not agree.
C|Which prefix makes "behave" mean behave badly?|mis|re#anti#super|Misbehave means to behave badly.
C|Which prefix makes "build" mean build again?|re|un#dis#anti|Rebuild means build again.
C|What does "rewrite" mean?|write again|write badly#not write#write first|Re means again.
C|What does "disappear" mean?|go out of sight|appear again#appear twice#come into view|Dis gives the opposite meaning.
C|What does "misspell" mean?|spell wrongly|spell again#not spell#spell out loud|Mis means wrongly.
C|What does the prefix "super" mean in "superhero"?|above or beyond|against#again#not|A superhero is beyond ordinary.
C|What does the prefix "anti" mean in "antifreeze"?|against|above#again#self|It works against freezing.
C|What does the prefix "auto" mean in "autograph"?|self|again#under#against|An autograph is written by the person.
C|Which word means "a very large market"?|supermarket|antimarket#remarket#dismarket|Super means bigger or beyond.
C|Which word means "not able"?|unable|reable#antiable#autoable|Un means not.
C|Which word means "not like"?|dislike|relike#superlike#autolike|Dislike means not like.
F|"Redo" means to do something again.|true|Re means again.
F|"Unkind" means very kind.|false|Un means not, so it is not kind.
F|A prefix goes at the end of a word.|false|A prefix goes at the start.
C|Which word best fills the gap? I had to ___ my shoelace.|retie|antitie#supertie#autotie|Retie means tie again.
C|Which word best fills the gap? Please ___ the box so we can see inside.|unpack|repack#mispack#antipack|Unpack means take things out.
C|Which word has a prefix?|return|rabbit#apple#garden|Re is added to turn.
C|Which word is the opposite of "obey"?|disobey|reobey#superobey#autoobey|Dis gives the opposite meaning.
` },

  { key: 'suffixes', name: 'Suffixes',
    hint: 'A suffix is added to the end of a word. ly tells us how, ful means full of, less means without, ness and ation make nouns, and ous makes adjectives.',
    data: `
C|Which word means "full of hope"?|hopeful|hopeless#hoping#hoped|Ful means full of.
C|Which word means "without care"?|careless|careful#caring#cares|Less means without.
C|Which word tells us how someone moves?|slowly|slowness#slower#slowest|Ly tells us how.
C|Which word is a noun made from "kind"?|kindness|kindly#kinder#kindest|Ness makes a noun.
C|Which word is a noun made from "inform"?|information|informing#informed#informs|Ation makes a noun.
C|Which word is an adjective made from "danger"?|dangerous|dangers#endanger#dangering|Ous makes an adjective.
C|Which word is an adjective made from "poison"?|poisonous|poisons#poisoned#poisoning|Ous makes an adjective.
C|What does "fearless" mean?|without fear|full of fear#fear again#making fear|Less means without.
C|What does "joyful" mean?|full of joy|without joy#against joy#joy again|Ful means full of.
C|Which suffix turns "quick" into a word that tells us how?|ly|ness#less#ous|Quickly tells us how.
C|Which suffix turns "sad" into a noun?|ness|ly#ous#ful|Sadness is a noun.
C|Which word best fills the gap? The sleeping baby breathed ___.|softly|softness#softer#soften|Softly tells us how the baby breathed.
C|Which word best fills the gap? Be ___ with that glass vase.|careful|careless#carefully#caring for|Careful describes how you should be.
C|Which word best fills the gap? The ___ mountain was high and rocky.|enormous|enormously#enormousness#enormity|Enormous describes the mountain.
F|"Useless" means very useful.|false|Less means without use.
F|A suffix goes at the end of a word.|true|That is what makes it a suffix.
F|"Happiness" is a noun.|true|Ness makes a noun.
C|Which word is spelt correctly?|happily|happyly#happly#happili|The y changes to i before ly.
C|Which word is spelt correctly?|beautiful|beautyful#beautifull#beatiful|The y changes to i before ful.
C|Which word is spelt correctly?|famous|fameous#famus#fameus|The e of fame drops before ous.
` },

  { key: 'word-families', name: 'Word families',
    hint: 'A word family is a group of words that share a root and a meaning, such as play, player, playful and replay.',
    data: `
C|Which word is in the same family as "help"?|helpful|hello#helmet#heap|Helpful is built from help.
C|Which word is in the same family as "play"?|player|plate#plant#plain|A player is someone who plays.
C|Which word is in the same family as "act"?|actor|ant#arch#axe|An actor acts.
C|Which word is in the same family as "sign"?|signal|sing#singer#sight|A signal is a kind of sign.
C|Which word is in the same family as "friend"?|friendly|fried#freeze#frown|Friendly is built from friend.
C|Which word does not belong to the family of "care"?|carrot|careful#careless#caring|Carrot has no link in meaning.
C|Which word does not belong to the family of "move"?|moose|moving#remove#movement|A moose is an animal.
C|Which word does not belong to the family of "cover"?|clover|uncover#discover#covering|Clover is a plant.
C|What is the root word of "unhelpful"?|help|unhelp#helpful#ful|Help is the word it is built from.
C|What is the root word of "replaying"?|play|replay#playing#lay|Play is the word it is built from.
C|What is the root word of "teacher"?|teach|tea#each#cher|A teacher teaches.
C|The words "solve", "solution" and "dissolve" share which root?|sol|ion#dis#lve|Sol is found in all three.
C|What does "cycle" suggest in "bicycle" and "recycle"?|going round|being wet#being loud#being small|Cycle is about circles.
F|"Jump", "jumper" and "jumping" are in the same word family.|true|They share the root jump.
F|"Sand" and "sandwich" are in the same word family.|false|Their meanings are not linked.
F|Words in a family share a root.|true|The root carries the shared meaning.
C|Which word best fills the gap? A person who paints is a ___.|painter|painting#paintful#paintly|Painter is someone who paints.
C|Which word best fills the gap? A place where we bake bread is a ___.|bakery|baking#baked#baker|A bakery is the place.
C|Which word best fills the gap? The plant showed great ___ this week.|growth|grower#grown#grew|Growth is the noun from grow.
C|Which group is one word family?|sign, signal, signature|sing, song, sink#cat, cap, can#light, night, right|They share the root sign.
` },

  { key: 'homophones', name: 'Words that sound the same',
    hint: 'Homophones sound the same but are spelt differently and mean different things, such as here and hear, or one and won.',
    data: `
C|Which word best fills the gap? I can ___ the birds.|hear|here#hair#her|You hear with your ears.
C|Which word best fills the gap? Come over ___.|here|hear#hare#hair|Here means this place.
C|Which word best fills the gap? We ___ the race!|won|one#wan#own|Won is the past of win.
C|Which word best fills the gap? There is only ___ cake left.|one|won#own#on|One is a number.
C|Which word best fills the gap? The dogs wagged ___ tails.|their|there#they're#the|Their shows belonging.
C|Which word best fills the gap? Put the box over ___.|there|their#they're#theirs|There is a place.
C|Which word best fills the gap? I would like to go ___.|too|two#to#tow|Too means as well.
C|Which word best fills the gap? I have ___ hands.|two|to#too#tow|Two is a number.
C|Which word best fills the gap? We swam in the ___.|sea|see#say#si|The sea is water.
C|Which word best fills the gap? A ___ has thorns and petals.|flower|flour#floor#flew|A flower grows in a garden.
C|Which word best fills the gap? We need ___ to bake bread.|flour|flower#floor#flow|Flour is used in baking.
C|Which word best fills the gap? The brave ___ rode a horse.|knight|night#nit#kite|A knight is a soldier in armour.
C|Which word best fills the gap? I ate the ___ cake.|whole|hole#hall#howl|Whole means all of it.
C|Which word best fills the gap? A rabbit dug a ___.|hole|whole#hold#hull|A hole is a gap in the ground.
C|Which word means "to look at"?|see|sea#say#set|You see with your eyes.
C|Which word means "not old"?|new|knew#now#gnu|New means just made or got.
F|"Knew" is the past of "know".|true|I knew the answer.
F|"Meet" and "meat" mean the same thing.|false|They sound the same but differ in meaning.
C|Which sentence is correct?|I knew the right answer.|I new the right answer.#I knew the write answer.#I new the write answer.|Knew is from know, and right means correct.
C|Which sentence is correct?|The sun is in the sky.|The son is in the sky.#The sun is inn the sky.#The son is inn the sky.|The sun shines in the sky.
` },
];
