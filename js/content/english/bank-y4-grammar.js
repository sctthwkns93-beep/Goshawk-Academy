// Year 4 grammar questions, written by hand. One question per line, easy first, hardest last.
//   C|question|right answer|wrong1#wrong2#wrong3|explanation        tap one choice
//   F|statement|true or false|explanation                          true or false
//   W|question|sentence with *the answer* marked|explanation         tap a word
//   G|question|sentence with ^ after the word the mark goes after|explanation   tap a gap

export const Y4_GRAMMAR = [
  { key: 'wordclasses', name: 'Nouns, verbs, adjectives and adverbs',
    hint: 'Nouns name things. Verbs are actions. Adjectives describe nouns. Adverbs describe verbs.',
    data: `
W|Tap the noun.|The *dog* barked.|A noun names a person, animal, place or thing. Dog is an animal.
W|Tap the verb.|The girl *jumped* high.|A verb is an action word. Jumped is what the girl did.
W|Tap the adjective.|I saw a *tiny* spider.|An adjective describes a noun. Tiny describes the spider.
C|Which word is a verb?|swim|table#green#happy|Swim is something you can do.
C|Which word is a noun?|castle|quickly#brave#run|A castle is a place, so it is a noun.
C|Which word is an adjective?|cold|river#walk#slowly|Cold describes how something feels.
W|Tap the adverb.|The snail moved *slowly*.|An adverb tells us how an action is done. Slowly describes moved.
W|Tap the verb.|Birds *sing* in the morning.|Sing is what the birds do.
W|Tap the noun.|The tall *tower* leaned over.|Tower is a thing, so it is a noun.
C|Which word is the adverb? She spoke quietly.|quietly|She#spoke|Quietly tells us how she spoke.
C|What type of word is "fierce" in: The fierce lion roared.|adjective|noun#verb#adverb|Fierce describes the lion.
C|What type of word is "roared" in: The fierce lion roared.|verb|noun#adjective#adverb|Roared is the action.
C|What type of word is "loudly" in: The lion roared loudly.|adverb|noun#verb#adjective|Loudly tells us how the lion roared.
F|A noun describes a verb.|false|An adverb describes a verb. A noun names something.
C|Which word can be a noun or a verb?|play|happy#blue#quickly|We can play a game (verb) or watch a play (noun).
W|Tap the adjective.|The *old*, creaky door opened.|Old describes the door.
C|Which sentence has an adverb?|The rabbit hopped quickly.|Rabbits eat carrots.#The tall boy had a red hat.#Frogs live near ponds.|Quickly tells us how the rabbit hopped.
W|Tap the adverb.|She *carefully* carried the eggs.|Carefully tells us how she carried them.
C|Which word is an adjective in: The silver moon shone brightly.|silver|moon#shone#brightly|Silver describes the moon.
F|"Beautiful" is an adjective.|true|It describes a noun, such as a beautiful garden.
` },

  { key: 'nounphrases', name: 'Expanded noun phrases',
    hint: 'An expanded noun phrase adds describing words before or after a noun.',
    data: `
C|Which is an expanded noun phrase?|the tiny, furry kitten|jumped over the wall#ran very fast#was sleeping soundly|It has describing words around the noun kitten.
C|Which noun phrase gives the most detail?|the tall, shiny, silver rocket|the rocket#a rocket#the big rocket|Three describing words tell us the most.
W|Tap the main noun in this phrase.|the old wooden *chest*|Old and wooden describe the chest.
W|Tap the main noun in this phrase.|a bright yellow *balloon*|Bright and yellow describe the balloon.
C|Which phrase adds describing words to "the dog"?|the muddy brown dog|the dog ran#dog the#the dog barked|Muddy and brown describe the dog.
C|Which describing words fit best? The ___ castle stood on the hill.|ancient, crumbling|quickly, loudly#ran, jumped#and, but|Describing words go before the noun.
F|"The girl with the red coat" is an expanded noun phrase.|true|With the red coat tells us more about the girl.
C|Which noun phrase adds detail after the noun?|the box of old toys|the old box#the big box#a small box|Of old toys comes after the noun box.
W|Tap the main noun in this phrase.|the *girl* with the red scarf|The phrase is about the girl.
C|Which sentence uses an expanded noun phrase?|The scruffy little puppy wagged its tail.|The puppy wagged its tail.#It wagged its tail.#He wagged it.|Scruffy little puppy adds detail.
F|An expanded noun phrase must contain a verb.|false|It adds detail to a noun and does not need a verb.
C|Which noun phrase is about a place?|the busy market square|the sleepy cat#a loud noise#the red apple|A market square is a place.
C|Which phrase adds detail after the noun?|the cottage by the river|the pretty cottage#the old cottage#a cottage|By the river comes after the noun.
W|Tap the main noun in this phrase.|the *teacher* in the blue jumper|The phrase is about the teacher.
C|Which is NOT an expanded noun phrase?|ran across the field|the frightened little mouse#a basket of juicy apples#the man in the top hat|Ran across the field is an action, not a noun phrase.
C|Which sentence adds the most detail to "I saw a bird."?|I saw a tiny, golden bird.|I saw it fly.#I saw and heard.#I saw a bird flew.|Tiny and golden describe the bird.
C|Which describing word fits best? the ___ night sky|starry|quickly#carefully#and|An adjective describes the sky.
C|What does "the rusty old bicycle" describe?|a bicycle|a rusty person#an old road#a quick ride|The describing words go with bicycle.
F|"The huge, hairy spider" is an expanded noun phrase.|true|Huge and hairy describe the spider.
C|Which phrase tells us the most about the dragon?|the fierce, green dragon with silver wings|the dragon#a dragon#the green dragon|It uses describing words before and after.
` },

  { key: 'fronted', name: 'Fronted adverbials',
    hint: 'A fronted adverbial comes at the start of a sentence and tells us when, where or how. A comma follows it.',
    data: `
G|Tap where the comma goes.|Later that day^ we went to the park.|A comma follows a fronted adverbial.
G|Tap where the comma goes.|In the morning^ Dad made pancakes.|In the morning is the fronted adverbial.
G|Tap where the comma goes.|Suddenly^ the lights went out.|A comma follows Suddenly.
G|Tap where the comma goes.|Under the bridge^ a troll was hiding.|Under the bridge tells us where.
C|Which is a fronted adverbial?|Early one morning|the cat#was running#my big brother|It tells us when and sits at the front.
C|What does "Behind the shed" tell us? Behind the shed, a hedgehog slept.|where|when#how#who|It tells us where the hedgehog slept.
C|What does "Yesterday afternoon" tell us? Yesterday afternoon, we went swimming.|when|where#how#why|It tells us when.
G|Tap where the comma goes.|After the storm^ the sun came out.|After the storm tells us when.
G|Tap where the comma goes.|Every Saturday^ we visit Gran.|Every Saturday tells us when.
C|What does "With great care" tell us? With great care, she carried the glass.|how|when#where#who|It tells us how she carried it.
C|Which sentence has a fronted adverbial?|Before lunch, we played outside.|We played outside before lunch.#We played outside.#Lunch was tasty.|Before lunch is at the front.
C|Which sentence is punctuated correctly?|Next to the window, a cat sat.|Next to the window a cat, sat.#Next, to the window a cat sat.#Next to the window a cat sat,|The comma goes after the fronted adverbial.
F|A fronted adverbial comes at the end of a sentence.|false|Fronted means at the front.
F|A comma usually comes after a fronted adverbial.|true|The comma separates it from the rest of the sentence.
G|Tap where the comma goes.|Without a sound^ the fox crept away.|Without a sound tells us how.
G|Tap where the comma goes.|Just before bedtime^ I read my book.|Just before bedtime tells us when.
C|Which fronted adverbial tells us WHEN?|Later that night|Under the stairs#With a smile#In the garden|Later that night is a time.
C|Which fronted adverbial tells us WHERE?|Across the field|Soon after#With a giggle#Last week|Across the field is a place.
G|Tap where the comma goes.|At the end of the lane^ there was a gate.|At the end of the lane tells us where.
C|Choose the best fronted adverbial: ___, the children raced to the gate.|As quick as a flash|a quick flash#the children#was running|It tells us how they raced.
` },

  { key: 'pronouns', name: 'Pronouns',
    hint: 'A pronoun takes the place of a noun, such as he, she, it, we or they.',
    data: `
C|Which pronoun can replace "Tom"? Tom likes football.|He|She#They#It|Tom is a boy, so we use he.
C|Which pronoun can replace "the girls"?|they|she#it#he|Girls is plural, so we use they.
C|Choose the pronoun: ___ is raining outside.|It|He#She#They|We say it is raining.
W|Tap the pronoun.|Ben ran fast because *he* was late.|He takes the place of Ben.
W|Tap the pronoun.|The kittens are asleep, so *they* are quiet.|They takes the place of the kittens.
C|Which word is a pronoun? Mia lost the bag, so she cried.|she|Mia#lost#bag|She takes the place of Mia.
C|Which pronoun replaces "my brother and I"?|we|they#he#you|We includes the speaker.
C|Which pronoun replaces "the dog"?|it|they#we#you|One animal is it.
C|Which sentence uses a pronoun to avoid repeating a noun?|Ana found a coin and she kept it.|Ana found a coin and Ana kept the coin.#Ana found a coin and a coin kept.#Found Ana coin.|She and it replace Ana and the coin.
C|Which is better?|Lucy was tired, so she went to bed.|Lucy was tired, so Lucy went to bed.#Lucy was tired, so her went to bed.#Lucy was tired, so them went to bed.|She avoids repeating Lucy.
C|Choose the correct pronoun: Give the book to ___ (the boys).|them|they#he#we|Them is used after "to".
C|Choose the correct pronoun: My sister and ___ went shopping.|I|me#my#mine|My sister and I went shopping.
C|Choose the pronoun: The twins said ___ were hungry.|they|he#she#it|Twins are two people, so they.
C|In "The cake was big, but it was tasty", what does "it" stand for?|the cake|the party#the oven#nothing|It stands for the cake.
F|A pronoun takes the place of a noun.|true|He, she and they are pronouns.
F|"Table" is a pronoun.|false|Table is a noun.
C|Which word is NOT a pronoun?|garden|she#they#we|Garden is a noun.
C|Which pronoun replaces "Mum and Dad"?|they|we#it#he|Two people who are not speaking is they.
C|Choose the pronoun: ___ are going to the zoo. (me and my friends)|We|They#He#You|We includes the speaker.
C|Choose the pronoun: The box is heavy, so ___ needs two people to lift it.|it|she#they#we|One box is it.
` },

  { key: 'determiners', name: 'Determiners',
    hint: 'A determiner comes before a noun, such as a, an, the, this, those, my, some or every.',
    data: `
C|Which word is a determiner? The cat sat down.|The|cat#sat#down|The comes before the noun cat.
C|Choose a or an: ___ apple|an|a#and#on|Use an before a vowel sound.
C|Choose a or an: ___ umbrella|an|a#in#on|Umbrella starts with a vowel sound.
C|Choose a or an: ___ dog|a|an#and#in|Dog starts with a consonant sound.
W|Tap the determiner.|I ate *some* soup.|Some comes before the noun soup.
W|Tap the determiner.|*Those* birds are loud.|Those comes before birds.
W|Tap the determiner.|She picked up *her* bag.|Her comes before bag.
C|Choose the determiner: ___ apples are red.|These|This#A#An|Apples is plural, so use these.
C|Choose the determiner: ___ book is on the desk.|This|These#Those#Many|Book is single, so use this.
C|Which determiner shows who owns something?|my|the#a#some|My shows ownership.
C|Which word is a determiner? Each child has pencils.|Each|child#has#pencils|Each comes before child.
C|Which sentence is correct?|Those dogs are friendly.|Those dog are friendly.#A dogs are friendly.#An dogs are friendly.|Those goes with a plural noun.
C|Which sentence is correct?|I need an egg.|I need a egg.#I need an dog.#I need a apple.|An goes before a vowel sound.
C|Which phrase contains a determiner?|that old shed|old shed#green shed#tiny sheds|That is a determiner.
C|Choose a or an: ___ unicorn|a|an#and#in|Unicorn starts with a y sound, so use a.
C|Choose a or an: ___ hour|an|a#and#in|The h is silent, so hour starts with a vowel sound.
C|Choose a or an: ___ orange|an|a#and#in|Orange starts with a vowel sound.
F|"The" is a determiner.|true|It comes before a noun.
F|"Every" is a determiner.|true|Every comes before a noun, as in every child.
C|"Many" in "many children" is a|determiner|noun#verb#adverb|Many comes before the noun children.
` },

  { key: 'standardenglish', name: 'Standard English verb forms',
    hint: 'Standard English uses the correct verb forms, such as we were, I did and I saw.',
    data: `
C|Which sentence is correct?|We were at the park.|We was at the park.#We is at the park.#We be at the park.|We use were with we.
C|Which sentence is correct?|I did my homework.|I done my homework.#I doed my homework.#I does my homework.|We say I did.
C|Which sentence is correct?|She saw a rainbow.|She seen a rainbow.#She sawed a rainbow.#She see a rainbow.|We say she saw.
C|Which sentence is correct?|They went to school.|They goed to school.#They gone to school.#They go to school yesterday.|Went is the past of go.
C|Which sentence is correct?|I have eaten lunch.|I have ate lunch.#I has eaten lunch.#I have eat lunch.|We say have eaten.
C|Which sentence is correct?|You were late.|You was late.#You be late.#You is late.|We use were with you.
C|Which sentence is correct?|Those cakes look nice.|Them cakes look nice.#These cake look nice.#Them there cakes look nice.|Those is the right word here.
C|Fill the gap: The children ___ playing.|were|was#be#is|Children is plural, so were.
C|Fill the gap: He ___ his bike to school yesterday.|rode|ridden#rided#ride|Rode is the past of ride.
C|Fill the gap: I have ___ my coat.|worn|wore#weared#wear|We say have worn.
C|Fill the gap: She has ___ to the shop.|gone|went#goed#go|We say has gone.
C|Fill the gap: We ___ a film last night.|watched|watch#watching#has watched|Last night means the past.
C|Which sentence is correct?|We haven't got any milk.|We haven't got no milk.#We ain't got any milk.#We hasn't got any milk.|Avoid two negatives in one sentence.
C|Which sentence is correct?|I didn't see anything.|I didn't see nothing.#I never seen nothing.#I seen nothing.|Avoid two negatives.
C|Fill the gap: My friend and I ___ at the cinema.|were|was#is#am|My friend and I is plural, so were.
C|Fill the gap: She ___ beautifully yesterday.|sang|sung#singed#sings|Sang is the past of sing.
C|Fill the gap: I have ___ the answer.|known|knew#knowed#know|We say have known.
C|Fill the gap: They have ___ their lunch.|finished|finish#finishing#finishes|Have is followed by finished.
F|"We was late" is Standard English.|false|Standard English uses we were.
F|"I did it" is Standard English.|true|Did is correct.
` },
];
