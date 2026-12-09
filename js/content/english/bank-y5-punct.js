// Year 5 punctuation and vocabulary questions. Same line format as bank-y4-grammar.js.
// Parenthesis uses brackets and commas only. No dashes anywhere.

export const Y5_PUNCTUATION = [
  { key: 'commas', name: 'Commas for clarity',
    hint: "Commas make the meaning clear. They separate clauses, lists and extra information.",
    data: `
G|Tap where the comma goes.|Let's eat^ Grandma.|The comma shows we are speaking to Grandma.
G|Tap where the comma goes.|When the rain stopped^ we went out.|A comma follows the opening clause.
G|Tap where the comma goes.|If you are ready^ we can start.|A comma follows the opening clause.
G|Tap where the comma goes.|Although it was late^ we kept going.|A comma follows the opening clause.
C|Which is correct?|My cat, who is called Tom, loves fish.|My cat, who is called Tom loves fish.#My cat who, is called Tom, loves fish.#My, cat who is called Tom loves fish.|Commas go either side of extra information.
C|What does "Let's eat, Grandma." mean?|we are speaking to Grandma|we are eating Grandma#Grandma is hungry#nothing changes|The comma shows who is spoken to.
C|Which is correct?|Without a doubt, it was the best day.|Without a doubt it, was the best day.#Without, a doubt it was the best day.#Without a doubt it was the best, day.|The comma follows the opening phrase.
C|Which list is correct?|We packed sandwiches, apples, crisps and juice.|We packed, sandwiches apples crisps and juice.#We packed sandwiches apples, crisps, and juice,#We packed sandwiches, apples, crisps, and, juice.|Commas separate the items.
C|Which sentence is punctuated correctly?|Although he was tired, Sam finished the race.|Although he was tired Sam, finished the race.#Although, he was tired Sam finished the race.#Although he was tired Sam finished, the race.|The comma follows the opening clause.
C|Which is correct?|Yes, I would like some.|Yes I, would like some.#Yes I would, like some.#Yes I would like, some.|A comma follows yes.
C|Which is correct?|Mum, can I go out?|Mum can, I go out?#Mum can I, go out?#Mum can I go, out?|A comma follows the name when we speak to someone.
F|A comma can change the meaning of a sentence.|true|Compare Let's eat, Grandma with Let's eat Grandma.
F|We put a comma between a subject and its verb.|false|The subject and verb stay together.
C|Which is correct?|In the end, we won.|In, the end we won.#In the end we, won.#In the end we won,|The comma follows the opening phrase.
C|Where do the commas go? The farmer fed the pigs the hens the geese and the ducks.|after pigs and after hens|after fed and after pigs#after geese only#nowhere|Commas separate the items in the list.
G|Tap where the comma goes.|Rain or shine^ we play outside.|A comma follows the opening phrase.
G|Tap where the comma goes.|As soon as we arrived^ the show began.|A comma follows the opening clause.
G|Tap where the comma goes.|Hearing a noise^ she looked up.|A comma follows the opening phrase.
G|Tap where the comma goes.|Once upon a time^ there lived a king.|A comma follows the opening phrase.
G|Tap where the comma goes.|Unfortunately^ the shop was closed.|A comma follows Unfortunately.
` },

  { key: 'parenthesis', name: 'Brackets and commas for extra information',
    hint: "Parenthesis is extra information added to a sentence. Put it in brackets or between commas. The sentence must still make sense without it.",
    data: `
C|Which sentence uses brackets correctly?|My brother (who is six) loves dinosaurs.|My brother who (is six) loves dinosaurs.#(My brother) who is six loves dinosaurs.#My brother who is six loves (dinosaurs.)|The extra information is inside the brackets.
C|What is the parenthesis? The dog (a spaniel) barked.|a spaniel|The dog#barked#dog a spaniel|It is the extra information.
G|Tap where the second comma goes.|My aunt, who lives in Spain^ is visiting us.|Extra information needs a comma at each end.
G|Tap where the second comma goes.|The museum, which opened last year^ is very popular.|Extra information needs a comma at each end.
G|Tap where the second comma goes.|Our teacher, Mrs Khan^ plays the guitar.|Extra information needs a comma at each end.
G|Tap where the second comma goes.|The film, a comedy^ made us laugh.|Extra information needs a comma at each end.
F|Parenthesis is extra information in a sentence.|true|It adds detail.
F|A sentence should still make sense if the parenthesis is removed.|true|The extra information can be taken out.
C|Which can mark parenthesis?|brackets or commas|capital letters or full stops#question marks or apostrophes#speech marks or colons|Brackets and commas mark extra information.
C|Which sentence is punctuated correctly?|The park (which is near my house) has a pond.|The park (which is near my house has) a pond.#(The park) which is near my house has a pond.#The park which is (near my house has a pond.)|The brackets surround only the extra information.
C|Which sentence is correct?|Mia, my best friend, lives next door.|Mia my best friend, lives next door.#Mia, my best friend lives next door.#Mia, my best, friend lives next door.|Commas go at both ends.
C|Remove the parenthesis: Our cat (Tigger) is asleep. What is left?|Our cat is asleep.|Our cat Tigger is asleep.#Tigger is asleep.#Our cat (is asleep.)|Take out the brackets and what is inside.
C|Which is NOT correct?|Jack (my cousin, is tall.|Jack (my cousin) is tall.#Jack, my cousin, is tall.#Jack is tall (my cousin is too).|The bracket is never closed.
C|Which sentence has parenthesis?|My sister, who is ten, likes chess.|My sister likes chess.#My sister is ten.#She likes chess.|Who is ten is extra information.
C|Which sentence has the commas in the right place?|The lion, a fierce hunter, roared.|The lion a fierce, hunter roared.#The lion, a fierce hunter roared.#The, lion a fierce hunter, roared.|Commas surround a fierce hunter.
C|Which words could go in brackets? The castle ___ is open today.|(built in 1200)|(is open)#(today)#(the castle)|The sentence still works without it.
C|Which sentence uses brackets correctly?|We visited Bath (a city in Somerset) last week.|We visited (Bath a city) in Somerset last week.#We visited Bath a city (in Somerset last week).#(We visited) Bath a city in Somerset last week.|The brackets surround the extra detail.
G|Tap where the second comma goes.|Dad, who loves football^ bought the tickets.|Extra information needs a comma at each end.
C|Which sentence has commas around extra information?|Our dog, a boxer, is very strong.|Our dog a boxer is very strong.#Our dog, a boxer is very strong.#Our, dog a boxer, is very strong.|Commas surround a boxer.
C|Which is the best way to add "who is nine" to: Ali plays chess.|Ali, who is nine, plays chess.|Ali who is nine plays chess.#Ali, who is nine plays chess.#Ali (who is nine plays) chess.|Commas go at both ends.
` },

  { key: 'speech5', name: 'Direct speech',
    hint: "Put speech marks around the spoken words. Start a new line for a new speaker. Punctuation goes inside the speech marks.",
    data: `
C|Which is correct?|"I'm tired," said Zoe, "so I am going to bed."|"I'm tired," said Zoe, "So I am going to bed."#"I'm tired, said Zoe, so I am going to bed."#"I'm tired" said Zoe "so I am going to bed."|So continues the same sentence.
C|Which is correct?|"Stop!" shouted Ben. "You will fall."|"Stop!" shouted Ben, "You will fall."#"Stop" shouted Ben. "You will fall."#"Stop!" shouted Ben "you will fall."|A new sentence starts with a capital.
C|Which is correct?|"Where did you go?" asked Mum. "I went to the shop," said Tom.|"Where did you go?" asked Mum, "I went to the shop," said Tom.#"Where did you go" asked Mum. "I went to the shop" said Tom.#"Where did you go?" asked Mum. "I went to the shop," Said Tom.|Each speaker has their own punctuation.
C|When a new person speaks, you should...|start a new line|stay on the same line#use brackets#use no punctuation|A new line shows a new speaker.
F|Speech marks go around the whole sentence, including who said it.|false|They go around the spoken words only.
C|Which is punctuated correctly?|"We can go now," said Dad, "if you are ready."|"We can go now," said Dad, "If you are ready."#"We can go now, said Dad," if you are ready.#"We can go now" said Dad, "if you are ready."|If continues the same sentence.
C|Which is reported speech?|She told me that she was late.|She said, "I am late."#"I am late," she said.#"Late," she said.|It does not use the exact words.
C|Which mark ends the spoken words? "I am hungry__" said Tom.|,|.#;#:|A comma goes before said, inside the speech marks.
C|Which is correct?|"Can we go?" asked Mia.|"Can we go?", asked Mia.#"Can we go," asked Mia?#"Can we go" asked Mia.|The question mark stays inside.
C|What goes inside speech marks?|only the spoken words and their punctuation|the whole sentence#only the name#nothing|Speech marks hold what is said.
C|Which is correct?|Gran said, "Come in out of the rain."|Gran said "Come in out of the rain".#Gran said, Come in out of the rain.#Gran said, "come in out of the rain."|A comma, then a capital letter.
C|Which uses a comma before the speech correctly?|He whispered, "It is a secret."|He whispered. "it is a secret."#He whispered "It is a secret."#He, whispered "It is a secret."|A comma follows whispered.
G|Tap where the comma goes.|She replied^ "I will be there at six."|A comma goes before the speech.
C|Which has the right capital letters?|"Hurry up," said Dad. "We are late."|"Hurry up," said Dad. "we are late."#"hurry up," said Dad. "We are late."#"Hurry up," Said Dad. "We are late."|Each new sentence of speech begins with a capital.
C|Which is punctuated correctly?|"Wow!" gasped Ali. "That is huge."|"Wow!" gasped Ali, "That is huge."#"Wow" gasped Ali. "That is huge."#"Wow!" gasped Ali. "that is huge."|A new sentence of speech begins with a capital.
C|Which verb could replace "said" to show anger? "Go away," he ___.|snapped|whispered#giggled#hummed|Snapped sounds angry.
C|Which could replace "said" to show a quiet voice? "I'm here," she ___.|whispered|roared#yelled#shrieked|Whispered is quiet.
C|Which sentence uses speech marks correctly?|"I like the blue one," said Jo.|"I like the blue one, said Jo."#I like the "blue one," said Jo.#"I like the blue one," "said Jo."|Only the spoken words are inside.
C|Which sentence is NOT direct speech?|Jo said that she liked it.|Jo said, "I like it."#"I like it," said Jo.#"I like it!" cried Jo.|It does not use the exact words.
F|A comma is used before speech marks when the speaker comes first.|true|He said, "Hello."
` },

  { key: 'apostrophes5', name: 'Apostrophes',
    hint: "An apostrophe shows belonging or missing letters. It's means it is or it has. Its shows belonging.",
    data: `
C|Which is correct? The dog wagged ___ tail.|its|it's#its'#it is|Its shows belonging.
C|Which is correct? ___ a lovely day.|It's|Its#Its'#Is|It's means it is.
C|Which is correct?|the children's books|the childrens' books#the childrens books#the childrens's books|Children is already plural.
C|Many teachers share a room. Which is correct?|the teachers' room|the teacher's room#the teachers's room#the teachers room|Many owners, so the apostrophe goes after the s.
C|What does the apostrophe show in "can't"?|missing letters|ownership#a plural#speech|It replaces no.
C|What does the apostrophe show in "Maya's bag"?|ownership|missing letters#a plural#speech|The bag belongs to Maya.
W|Tap the word that needs an apostrophe.|The *womens* race starts at ten.|Women's, because women is already plural.
W|Tap the word that needs an apostrophe.|Those are the *childrens* coats.|Children's coats.
C|Which sentence is correct?|They're playing in their garden.|Their playing in they're garden.#There playing in there garden.#They're playing in there garden.|They're means they are. Their shows belonging.
C|Choose: ___ going to win. (they are)|They're|Their#There#Theyre|They're means they are.
C|Choose: The cat licked ___ paws.|its|it's#its'#its's|Its shows belonging.
C|Choose: I think ___ going to rain. (it is)|it's|its#its'#its's|It's means it is.
C|Which is correct?|Who's coming to tea?|Whose coming to tea?#Who's' coming to tea?#Whos coming to tea?|Who's means who is.
C|Choose: ___ bag is this?|Whose|Who's#Whos#Whose'|Whose shows belonging.
F|"Its" with no apostrophe shows that something belongs to it.|true|Its is like his or her.
F|"It's" shows ownership.|false|It's means it is or it has.
C|Which sentence is wrong?|Three cat's sat on the wall.|The cat's tail is long.#The cats' bowls are empty.#The cat's name is Tom.|Three cats is a plain plural with no apostrophe.
C|Which is correct?|It's been a long day.|Its been a long day.#It's' been a long day.#Its' been a long day.|It's means it has here.
C|Which is correct?|the two babies' toys|the two baby's toys#the two babys toys#the two babies toys'|Many babies, so the apostrophe goes after the s.
C|Which is correct?|We aren't late.|We are'nt late.#We arent' late.#We ar'ent late.|The apostrophe replaces the o.
` },
];

export const Y5_VOCABULARY = [
  { key: 'synants5', name: 'Synonyms and antonyms',
    hint: "Synonyms mean nearly the same. Antonyms mean the opposite.",
    data: `
C|Which word means the same as reluctant?|unwilling|eager#happy#quick|Unwilling is similar.
C|Which word means the same as obvious?|clear|hidden#secret#tricky|Clear is similar.
C|Which word means the same as inform?|tell|ask#hide#forget|Tell is similar.
C|Which word means the same as permit?|allow|forbid#refuse#ignore|Allow is similar.
C|Which word means the same as rapid?|swift|gradual#weak#late|Swift is similar.
C|Which word means the same as peculiar?|odd|normal#ordinary#common|Odd is similar.
C|Which word means the same as abandon?|desert|keep#guard#hold|Desert is similar.
C|Which word means the same as essential?|vital|optional#minor#tiny|Vital is similar.
C|Which word means the same as fragile?|delicate|sturdy#heavy#huge|Delicate is similar.
C|Which word means the same as hesitate?|pause|rush#grab#dash|Pause is similar.
C|What is the opposite of generous?|mean|kind#giving#cheerful|Mean is the opposite.
C|What is the opposite of expand?|shrink|grow#stretch#widen|Shrink is the opposite.
C|What is the opposite of optimistic?|pessimistic|hopeful#cheerful#positive|Pessimistic is the opposite.
C|What is the opposite of transparent?|opaque|clear#thin#bright|Opaque is the opposite.
C|What is the opposite of voluntary?|compulsory|optional#helpful#willing|Compulsory is the opposite.
C|What is the opposite of accept?|refuse|take#receive#welcome|Refuse is the opposite.
C|What is the opposite of shallow?|deep|wide#flat#low|Deep is the opposite.
C|What is the opposite of ascend?|descend|climb#rise#float|Descend is the opposite.
C|Which pair are synonyms?|huge and enormous|hot and cold#fast and slow#up and down|Both mean very big.
C|Which pair are antonyms?|brave and cowardly|big and large#quick and fast#glad and happy|They are opposites.
` },

  { key: 'affixes5', name: 'Prefixes and suffixes',
    hint: "Prefixes such as pre, sub, super, inter, anti and auto change meaning. Suffixes such as en, ify and ate can turn words into verbs.",
    data: `
C|Which prefix means "before"?|pre|re#mis#sub|Pre means before.
C|Which prefix means "under"?|sub|super#inter#anti|Sub means under.
C|Which prefix means "above" or "beyond"?|super|sub#pre#mis|Super means above.
C|Which prefix means "between"?|inter|auto#anti#sub|Inter means between.
C|Which prefix means "against"?|anti|auto#pre#inter|Anti means against.
C|Which prefix means "self"?|auto|anti#pre#sub|Auto means self.
C|What does the prefix dis mean in "disappear"?|not or the opposite|again#before#self|Dis reverses the meaning.
C|Which suffix makes "short" into a verb?|en|ful#less#ly|Shorten is a verb.
C|Add -ify to "pure".|purify|pureify#purefy#puriffy|Drop the e and add ify.
C|Add -en to "wide".|widen|wideen#widden#wideon|Wide ends in e, so drop the e and add en.
C|Add -ate to "active".|activate|activeate#activat#activete|Drop the e and add ate.
C|Which word begins with a prefix meaning "between"?|international|interesting#intend#intact|Inter means between.
C|A submarine travels...|under the water|over the water#between the water#against the water|Sub means under.
C|In "supermarket", super means...|big or above|small#again#against|Super means above or big.
C|Which word means "not able"?|unable|misable#subable#preable|Un means not.
C|Which word means "to heat beforehand"?|preheat|reheat#overheat#unheat|Pre means before.
C|Which is the correct spelling?|disappoint|dissapoint#disapoint#dissappoint|Dis plus appoint.
C|Which is the correct spelling?|unnecessary|unecessary#unnecesary#unnecessery|Un plus necessary.
F|"Autograph" begins with a prefix meaning self.|true|Auto means self.
F|The suffix "-ify" often makes a verb.|true|Purify and simplify are verbs.
` },

  { key: 'homophones', name: 'Homophones',
    hint: "Homophones sound the same but are spelt differently and mean different things.",
    data: `
C|Choose: I can ___ the birds singing.|hear|here|Hear is what you do with your ears.
C|Choose: Come ___ and sit down.|here|hear|Here means in this place.
C|Choose: The children put on ___ coats.|their|there#they're|Their shows belonging.
C|Choose: Put the book over ___.|there|their#they're|There means in that place.
C|Choose: ___ going to be late.|They're|Their#There|They're means they are.
C|Choose: I ___ a letter to Gran.|wrote|rote#right|Wrote is the past of write.
C|Choose: Please turn ___ at the lights.|right|write#rite|Right is a direction.
C|Choose: The dog wagged its ___.|tail|tale|A tail is part of a dog.
C|Choose: She told a ___ about a dragon.|tale|tail|A tale is a story.
C|Choose: I will ___ you at the park.|meet|meat|Meet means to come together.
C|Choose: We had ___ for dinner.|meat|meet|Meat is food.
C|Choose: The ___ shone brightly.|sun|son|The sun is in the sky.
C|Choose: He did not ___ the answer.|know|no|Know means to understand.
C|Choose: She said ___ to the offer.|no|know|No is the opposite of yes.
C|Choose: He ___ the ball.|threw|through|Threw is the past of throw.
C|Choose: We walked ___ the park.|through|threw|Through means from one side to the other.
C|Choose: I wonder ___ it will rain.|whether|weather|Whether means if.
C|Choose: The head teacher is the school ___.|principal|principle|A principal is a leader.
F|"Their" and "there" are homophones.|true|They sound the same.
F|"Break" and "brake" mean the same.|false|They sound the same but mean different things.
` },

  { key: 'context', name: 'Meaning in context',
    hint: "Use the other words in the sentence to work out what a word means.",
    data: `
C|The weather was dreadful, so we stayed in. Dreadful means...|very bad|very good#quite warm#unusual|We stayed in, so the weather was bad.
C|She was elated when she won. Elated means...|very happy|very cross#very tired#very shy|Winning makes you happy.
C|The cave was dark and gloomy. Gloomy means...|dark and dull|bright and cheerful#small and cosy#warm and dry|It goes with dark.
C|The knight was valiant. Valiant means...|brave|lazy#clumsy#sleepy|Knights are known for courage.
C|He gave a swift reply. Swift means...|quick|slow#rude#long|It describes a reply.
C|The path was treacherous after the ice. Treacherous means...|dangerous|pleasant#short#wide|Ice makes a path dangerous.
C|The soup was scalding. Scalding means...|very hot|very cold#very salty#very thick|Scalding is extremely hot.
C|She tiptoed, careful not to disturb the baby. Disturb means...|wake or bother|help#feed#watch|She tiptoed to stay quiet.
C|The old house was deserted. Deserted means...|empty|crowded#tidy#new|No one lived there.
C|The crowd was enormous, so we could hardly move. Enormous means...|huge|tiny#quiet#friendly|We could hardly move.
C|He was famished after the long walk. Famished means...|very hungry|very thirsty#very tired#very happy|A long walk makes you hungry.
C|The wolf's howl was eerie. Eerie means...|strange and scary|loud and funny#soft and sweet#short and quick|Howls at night can feel scary.
C|I was baffled by the puzzle. Baffled means...|confused|bored#pleased#angry|A hard puzzle confuses you.
C|They were jubilant after the win. Jubilant means...|overjoyed|worried#upset#sleepy|A win brings joy.
C|The teacher was stern with the class. Stern means...|strict|funny#shy#clumsy|It describes how she acts.
C|The mouse was tiny, almost microscopic. Microscopic means...|too small to see easily|very loud#very fast#brightly coloured|It goes with tiny.
C|A shrill whistle pierced the air. Shrill means...|high and sharp|low and soft#warm#slow|Pierced shows a sharp sound.
C|The soldiers marched, weary after their journey. Weary means...|tired|hungry#excited#brave|A long journey makes you tired.
C|The ending was ambiguous, so people argued about it. Ambiguous means...|unclear|funny#happy#long|People argued because it was not clear.
C|The shop was bustling on Saturday. Bustling means...|busy|empty#closed#quiet|Saturdays are busy.
` },
];
