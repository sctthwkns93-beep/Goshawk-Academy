// Year 4 punctuation and vocabulary questions. Same line format as bank-y4-grammar.js.
// Parenthesis and dashes are not used anywhere in this app.

export const Y4_PUNCTUATION = [
  { key: 'speech', name: 'Speech marks',
    hint: 'Speech marks go around the exact words someone says. A comma, question mark or exclamation mark goes before the closing speech marks.',
    data: `
C|Which sentence is punctuated correctly?|Ben said, "I am hungry."|Ben said "I am hungry".#Ben said, I am hungry.#"Ben said, I am hungry."|Speech marks go around the spoken words only.
C|Speech marks go around...|the words someone says|the whole sentence#only the name#the full stop only|They show the exact words spoken.
F|Speech marks go around the words a person says.|true|They show exactly what was said.
G|Tap where the comma goes.|Mum said^ "Time for bed."|A comma goes after said, before the speech.
G|Tap where the comma goes.|The teacher shouted^ "Line up!"|A comma goes before the speech marks.
G|Tap where the comma goes.|Dad whispered^ "Be very quiet."|A comma goes before the speech marks.
G|Tap where the comma goes.|Gran asked^ "Who wants cake?"|A comma goes before the speech marks.
C|Which is correct?|"Run!" shouted Jo.|"Run!" Shouted Jo.#"Run" ! shouted Jo.#"Run!", shouted Jo.|The exclamation mark stays inside the speech marks.
C|Which is correct?|"Where are you going?" asked Sam.|"Where are you going" asked Sam?#"Where are you going?", asked Sam.#Where are you going? "asked Sam."|The question mark is inside the speech marks.
C|Which has the capital letter in the right place?|Mia said, "Let's play."|mia said, "Let's play."#Mia said, "let's play."#Mia Said, "Let's play."|Names and the first spoken word begin with capitals.
C|Which is reported speech, with no speech marks needed?|Ali said that he was cold.|Ali said, "I am cold."#"I am cold," said Ali.#"Cold," said Ali.|Reported speech tells what was said without the exact words.
C|Which end mark goes inside the speech marks? "Where is my hat__" asked Dad.|?|.#,#!|Dad asked a question.
C|Which end mark goes inside the speech marks? "Watch out__" cried Mia.|!|.#?#;|Cried shows an exclamation, so an exclamation mark fits best.
C|Where do the speech marks go? Can I have a biscuit? asked Tom.|"Can I have a biscuit?" asked Tom.|"Can I have a biscuit? asked Tom."#Can "I have a biscuit?" asked Tom.#Can I have a biscuit? "asked Tom."|Only the spoken words are inside.
C|Which is correct?|"We won," cheered Sam, "and we got a trophy!"|"We won, cheered Sam, and we got a trophy!"#"We won," cheered Sam, "And we got a trophy!"#"We won" cheered Sam "and we got a trophy!"|And carries on the sentence so it has no capital letter.
F|A new line is usually used when a new person starts speaking.|true|It helps the reader follow who is talking.
C|How many pairs of speech marks does this need? Tom said, "Hi," and Ali said, "Hello."|2|1#3#4|Each person's words have a pair.
C|Which is correct?|"It's late," said Gran, "so go to bed."|"It's late," said Gran, "So go to bed."#"It's late, said Gran, so go to bed."#"It's late" said Gran "so go to bed."|So carries on the sentence.
C|Which mark comes before the opening speech marks when the speaker comes first?|a comma|an apostrophe#a bracket#a question mark|Mum said, "Hello."
C|Which sentence shows the speech coming first?|"I'm cold," said Ali.|Ali said, "I'm cold."#Ali said he was cold.#Ali is cold.|The spoken words come before said Ali.
` },

  { key: 'possessive', name: 'Possessive apostrophes',
    hint: 'One owner: add apostrophe s (the girl\'s coat). Many owners ending in s: add the apostrophe after the s (the girls\' coats).',
    data: `
C|Which shows the coat belongs to one girl?|the girl's coat|the girls coat#the girls' coat#the girl coat's|One owner: apostrophe then s.
C|Which shows the coats belong to many girls?|the girls' coats|the girl's coats#the girls's coats#the girls coats'|Many owners ending in s: apostrophe after the s.
C|One dog owns a bone. Which is correct?|the dog's bone|the dogs' bone#the dogs bone#the dogs's bone|One dog, so apostrophe s.
C|Three dogs own bowls. Which is correct?|the dogs' bowls|the dog's bowls#the dogs's bowls#the dogs bowls|Many dogs, so apostrophe after the s.
C|The desk belongs to one teacher. Which is correct?|the teacher's desk|the teachers' desk#the teachers desk#the teacher desk's|One teacher, so apostrophe s.
F|An apostrophe can show that something belongs to someone.|true|It shows ownership.
F|We use an apostrophe to make a word plural.|false|Plurals usually just add s.
W|Tap the word that needs an apostrophe.|That is *Toms* hat.|Tom's hat shows the hat belongs to Tom.
W|Tap the word that needs an apostrophe.|The *babys* blanket is soft.|The baby's blanket belongs to one baby.
C|The toys belong to the children. Which is correct?|the children's toys|the childrens' toys#the childrens toys#the children toys'|Children is already plural, so add apostrophe s.
C|The hats belong to the men. Which is correct?|the men's hats|the mens' hats#the mens hats#the men hats'|Men is already plural, so add apostrophe s.
C|Which sentence is correct?|The bird's nest was high up.|The birds nest was high up.#The bird nest's was high up.#The birds's nest was high up.|One bird, so apostrophe s.
C|Two birds own one nest. Which is correct?|the birds' nest|the bird's nest#the birds's nest#the birds nest|Two owners, so apostrophe after the s.
W|There is one cat. Tap the word that needs an apostrophe.|The *cats* tail was fluffy.|One cat owns the tail: cat's.
C|Which is correct?|Jack's bike|Jacks bike#Jacks' bike#Jack bike's|A name adds apostrophe s.
C|Many pupils use the playground. Which is correct?|the pupils' playground|the pupil's playground#the pupils playground#the pupils's playground|Many owners, so apostrophe after the s.
C|The cat licked ___ paw.|its|it's#its'#it is|Its with no apostrophe shows belonging.
F|"It's" always means "it is" or "it has".|true|It's is a contraction, not ownership.
C|The toys belong to many babies. Which is correct?|the babies' toys|the baby's toys#the babys toys#the babie's toys|Babies is plural and ends in s.
C|Many girls play in one team. Which is correct?|The girls' team won.|The girl's team won.#The girls team's won.#The girls's team won.|Many girls, so the apostrophe goes after the s.
` },

  { key: 'contractions', name: 'Contractions',
    hint: 'A contraction joins two words. An apostrophe shows where letters are missing.',
    data: `
C|What is "don't" short for?|do not|did not#does not#done not|The o is missing.
C|What is "I'm" short for?|I am|I will#I have#I did|The a is missing.
C|What is "they're" short for?|they are|they were#they have#they did|The a is missing.
C|What is "we've" short for?|we have|we are#we would#we did|The ha is missing.
C|What is "won't" short for?|will not|would not#want not#was not|Won't is a special one.
C|What is "I'll" short for?|I will|I am#I have#I did|The wi is missing.
C|What is "let's" short for?|let us|let is#let was#let has|The u is missing.
C|Which is the correct contraction of "did not"?|didn't|did'nt#didnt'#din't|The apostrophe goes where the o was.
C|Which is the correct contraction of "could have"?|could've|could'ev#couldv'e#could'f|The ha is missing.
C|Which is the correct contraction of "they are"?|they're|their#there#they'er|The a is missing.
C|Which is the correct contraction of "you will"?|you'll|youl'l#yo'ull#you'l|The wi is missing.
C|Which is the correct contraction of "is not"?|isn't|is'nt#isnt'#isn'nt|The o is missing.
C|Which spelling is correct?|haven't|have'nt#havent'#hav'ent|The apostrophe replaces the o.
F|The apostrophe in a contraction shows where letters are missing.|true|It replaces the missing letters.
F|"Who's" and "whose" mean the same.|false|Who's means who is. Whose shows ownership.
C|Which word is a contraction?|can't|cannot#candle#canal|Can't is short for cannot.
C|Which letter is missing from "we're"? (we are)|a|e#w#r|The a is missing.
C|Which is the short form of "it is"?|it's|its#its'#i'ts|The i is missing.
C|Choose the correct word: ___ going to be late. (they are)|They're|Their#There#Theyre|They're means they are.
C|Choose the correct word: I think ___ my turn. (it is)|it's|its#its'#it'is|It's means it is.
` },

  { key: 'commas', name: 'Commas',
    hint: 'Use commas to separate items in a list and after a fronted adverbial.',
    data: `
G|Tap where the comma goes.|We bought apples^ pears and plums.|Commas separate items in a list.
G|Tap where the comma goes.|I packed a hat^ a scarf and gloves.|A comma follows hat.
G|Tap where the comma goes.|On Monday^ we start our project.|On Monday is a fronted adverbial.
G|Tap where the comma goes.|Slowly^ the door creaked open.|A comma follows the fronted adverbial.
F|We put commas between the items in a list.|true|Commas keep the items apart.
F|A comma usually goes before the last "and" in a list.|false|We do not usually need one before the final and.
C|Which sentence is punctuated correctly?|After school, we played football.|After school we, played football.#After, school we played football.#After school we played, football.|A comma follows the fronted adverbial.
C|Which list is punctuated correctly?|We need eggs, milk, flour and sugar.|We need, eggs milk flour and sugar.#We need eggs milk, flour, and sugar,#We need eggs, milk, flour, and, sugar.|Commas go between the items.
G|Tap where the comma goes.|Before the race^ Ana stretched.|Before the race is a fronted adverbial.
G|Tap where the comma goes.|In the dark forest^ an owl hooted.|A comma follows the fronted adverbial.
C|Which fronted adverbial needs a comma after it?|Later that night|The dog#was sleeping#cats and dogs|It is a fronted adverbial.
C|Why is there a comma? Without warning, the lights went out.|It follows the fronted adverbial.|It shows a question.#It shows speech.#It shows ownership.|Without warning is the fronted adverbial.
C|Which is correct?|Early in the morning, the farmer fed the hens.|Early in the morning the farmer, fed the hens.#Early, in the morning the farmer fed the hens.#Early in the morning the farmer fed, the hens.|The comma goes after the fronted adverbial.
C|Which sentence has the comma in the best place?|Inside the box, I found a key.|Inside the box I, found a key.#Inside, the box I found a key.#Inside the box I found, a key.|The comma goes after Inside the box.
C|How many commas does this need? We saw a fox a deer a badger and an owl.|2|1#3#4|Commas go after fox and deer. The last and replaces one.
C|Which sentence needs a comma?|Next week we are going to Wales.|We are going to Wales.#Wales is lovely.#I like Wales.|Next week is a fronted adverbial.
C|Which is correct?|Yesterday, my friend came over.|Yesterday my, friend came over.#Yesterday my friend, came over.#Yesterday my friend came, over.|The comma follows Yesterday.
C|Which sentence lists adjectives correctly?|It was a cold, dark, rainy night.|It was a cold dark, rainy, night.#It was, a cold dark rainy night.#It was a cold dark rainy, night.|Commas separate the describing words.
G|Tap where the comma goes in the list.|We visited Bath^ Bristol and Cardiff.|A comma goes after Bath.
G|Tap where the comma goes.|At lunchtime^ the hall is noisy.|At lunchtime is a fronted adverbial.
` },
];

export const Y4_VOCABULARY = [
  { key: 'synonyms', name: 'Synonyms',
    hint: 'Synonyms are words with a similar meaning.',
    data: `
C|Which word means the same as happy?|joyful|gloomy#angry#tired|Joyful and happy are similar.
C|Which word means the same as big?|enormous|tiny#thin#slow|Enormous means very big.
C|Which word means the same as small?|tiny|huge#loud#heavy|Tiny means very small.
C|Which word means the same as fast?|quick|slow#late#calm|Quick and fast are similar.
C|Which word means the same as cold?|chilly|boiling#damp#soft|Chilly means rather cold.
C|Which word means the same as shout?|yell|whisper#mumble#sigh|Yell is a loud shout.
C|Which word means the same as begin?|start|finish#stop#hide|Start and begin are similar.
C|Which word means the same as tired?|exhausted|energetic#thirsty#bored|Exhausted means very tired.
C|Which word means the same as beautiful?|lovely|ugly#rough#heavy|Lovely and beautiful are similar.
C|Which word means the same as brave?|courageous|timid#clumsy#greedy|Courageous means brave.
C|Which word means the same as angry?|furious|cheerful#calm#shy|Furious means very angry.
C|Which word means the same as walk?|stroll|sprint#leap#sit|A stroll is a slow walk.
C|Which word means the same as look?|glance|listen#taste#smell|A glance is a quick look.
C|Which word means the same as clever?|intelligent|foolish#careless#lazy|Intelligent means clever.
C|Which word means the same as tremble?|shake|smile#hide#rest|Tremble and shake are similar.
C|Which word means the same as ancient?|very old|brand new#very small#quite loud|Ancient means very old.
C|Which word means the same as enormous?|gigantic|miniature#delicate#speedy|Gigantic means huge.
C|Which word means the same as nervous?|anxious|confident#sleepy#proud|Anxious means worried.
C|Which word means almost the same as hungry?|starving|stuffed#thirsty#sleepy|Starving means very hungry.
C|Which word means the same as glad?|pleased|upset#sore#sharp|Pleased and glad are similar.
` },

  { key: 'antonyms', name: 'Antonyms',
    hint: 'Antonyms are words with opposite meanings.',
    data: `
C|What is the opposite of hot?|cold|warm#sunny#boiling|Hot and cold are opposites.
C|What is the opposite of up?|down|over#high#top|Up and down are opposites.
C|What is the opposite of happy?|sad|glad#jolly#cheerful|Happy and sad are opposites.
C|What is the opposite of heavy?|light|large#dark#hard|Heavy and light are opposites.
C|What is the opposite of fast?|slow|quick#swift#rapid|Fast and slow are opposites.
C|What is the opposite of early?|late|soon#first#quick|Early and late are opposites.
C|What is the opposite of wet?|dry|damp#soggy#cold|Wet and dry are opposites.
C|What is the opposite of hard?|soft|firm#solid#rough|Hard and soft are opposites.
C|What is the opposite of empty?|full|hollow#clear#bare|Empty and full are opposites.
C|What is the opposite of strong?|weak|mighty#brave#tough|Strong and weak are opposites.
C|What is the opposite of tidy?|messy|neat#clean#smart|Tidy and messy are opposites.
C|What is the opposite of rough?|smooth|bumpy#hard#tough|Rough and smooth are opposites.
C|What is the opposite of ancient?|modern|old#historic#dusty|Ancient and modern are opposites.
C|What is the opposite of arrive?|depart|enter#reach#stay|Arrive and depart are opposites.
C|What is the opposite of increase?|decrease|grow#rise#expand|Increase and decrease are opposites.
C|What is the opposite of victory?|defeat|triumph#success#prize|Victory and defeat are opposites.
C|What is the opposite of generous?|selfish|kind#giving#caring|Generous and selfish are opposites.
C|What is the opposite of include?|exclude|invite#contain#add|Include and exclude are opposites.
F|"Hot" and "boiling" are antonyms.|false|Boiling means very hot. They are similar, not opposite.
F|"Brave" and "cowardly" are antonyms.|true|They are opposites.
` },

  { key: 'affixes', name: 'Prefixes and suffixes',
    hint: 'A prefix goes at the start of a word. A suffix goes at the end.',
    data: `
C|Which prefix means "not" in unhappy?|un|re#pre#mis|Un means not.
C|What does "re" mean in redo?|again|not#before#under|Re means again.
C|Which word has a prefix?|unlock|lock#lack#luck|Un is a prefix added to lock.
C|Which word has a suffix?|careful|care#cart#car|Ful is a suffix added to care.
F|A prefix goes at the end of a word.|false|A prefix goes at the start.
F|A suffix goes at the end of a word.|true|Suffixes such as ful and ness go at the end.
C|What does the suffix -less mean?|without|with#again#before|Careless means without care.
C|What does the suffix -ful mean?|full of|without#again#not|Careful means full of care.
C|What does "mis" mean in misspell?|wrongly|again#before#not|Mis means wrongly.
C|Add a prefix to make the opposite of "kind".|unkind|rekind#prekind#subkind|Un makes the opposite.
C|Add -ness to "kind".|kindness|kindnes#kindeness#kindnest|Just add ness.
C|Add -ly to "quiet".|quietly|quietely#quietley#quitely|Just add ly.
C|Add -ment to "enjoy".|enjoyment|enjoiment#enjoyement#enjoymant|Just add ment.
C|Add -ous to "danger".|dangerous|dangerus#dangeous#dangerious|Just add ous.
C|Which prefix makes "legal" the opposite?|il|un#dis#mis|Illegal is the opposite.
C|Which prefix makes "responsible" the opposite?|ir|il#im#un|Irresponsible is the opposite.
C|What is the opposite of "visible"?|invisible|unvisible#disvisible#mivisible|In makes the opposite.
C|Which word means "to fill again"?|refill|unfill#misfill#disfill|Re means again.
C|Which spelling is correct?|disagree|dissagree#disagrea#disagrre|Dis plus agree.
C|What is the root word of "unhappily"?|happy|unhappy#happily#hap|Remove un and ily to find happy.
` },

  { key: 'wordfamilies', name: 'Word families',
    hint: 'Words in a family share a root word and a similar meaning.',
    data: `
C|Which word is in the same family as "act"?|action|ant#acorn#cat|Action comes from act.
C|Which word is in the same family as "sign"?|signature|sing#sigh#single|Signature comes from sign.
C|Which word is in the same family as "medic"?|medicine|melon#metal#mend|Medicine is in the medic family.
C|Which word is in the same family as "child"?|children|chill#chilly#chief|Children comes from child.
C|Which word is in the same family as "help"?|helpful|held#hello#helmet|Helpful comes from help.
C|Which word is in the same family as "teach"?|teacher|tea#beach#reach|Teacher comes from teach.
C|Which word is in the same family as "photo"?|photograph|phone#phrase#physical|Photograph is in the photo family.
F|"Teacher" and "teaching" are in the same word family.|true|Both come from teach.
C|Which word does NOT belong in the "play" family?|plank|player#playful#replay|Plank is not about play.
C|Which word does NOT belong in the "sun" family?|sung|sunny#sunlight#sunshine|Sung is from sing.
C|Which word is in the same family as "joy"?|enjoy|joke#jog#jaw|Enjoy contains joy.
C|Which word is in the same family as "science"?|scientist|scissors#scent#silence|Scientist comes from science.
C|Which word is in the same family as "nation"?|national|notion#ration#station|National comes from nation.
C|Which word is in the same family as "press"?|pressure|prefer#present#prize|Pressure comes from press.
C|Which word is in the same family as "history"?|historic|hostel#hiss#hired|Historic comes from history.
C|Which word is in the same family as "dark"?|darkness|dart#dare#drake|Darkness comes from dark.
C|Which word is NOT in the same family as "sign"?|sing|signal#signature#design|Sing is a different word.
C|"Happy", "unhappy" and "happiness" share which root word?|happy|un#ness#ily|They all contain happy.
F|"Bicycle" and "biplane" share the prefix bi, meaning two.|true|A bicycle has two wheels and a biplane has two wings.
C|Which word is in the same family as "grammar"?|grammatical|gramophone#grandma#glamour|Grammatical comes from grammar.
` },
];
