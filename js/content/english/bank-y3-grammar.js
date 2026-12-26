// Year 3 grammar questions. Same line format as bank-y4-grammar.js. Ages 7 to 8.

export const Y3_GRAMMAR = [
  { key: 'conjunctions', name: 'Joining words: when, if, because, although',
    hint: 'A conjunction joins two parts of a sentence. When tells us the time, if tells us a condition, because gives a reason and although shows something surprising.',
    data: `
C|Which word best fills the gap? I wore a coat ___ it was cold.|because|although#or#but|The cold is the reason for the coat.
C|Which word best fills the gap? ___ it was raining, we still played outside.|Although|Because#If#So|Playing in rain is surprising, so we use although.
C|Which word best fills the gap? You can have a biscuit ___ you tidy up.|if|although#but#or|Tidying up is the condition.
C|Which word best fills the gap? The bell rang ___ we were eating lunch.|when|if#so#or|When tells us the time the bell rang.
W|Tap the conjunction.|We stayed in *because* it snowed.|Because joins the two parts and gives a reason.
W|Tap the conjunction.|Sam smiled *when* he saw the puppy.|When joins the two parts and tells us the time.
W|Tap the conjunction.|I will help *if* you ask me.|If gives the condition for helping.
W|Tap the conjunction.|Mia was happy *although* she lost.|Although shows that being happy was surprising.
F|In "I ran because I was late", the word "because" gives a reason.|true|Being late is why the person ran.
F|In "Call me if you need help", the word "if" tells us the colour.|false|If gives a condition.
C|Which sentence uses "because" correctly?|He yawned because he was tired.|He was tired because he yawned loudly at night.#Because he yawned, and tired he was.#He because tired yawned he.|Being tired is the reason for yawning.
C|Which word gives a reason?|because|under#very#soon|Because tells us why.
C|Which word best fills the gap? We will go to the park ___ the sun comes out.|if|although#but#because of|We only go if it is sunny.
C|Which word best fills the gap? Dad whistles ___ he washes the car.|when|so#or#than|It tells us what time he whistles.
C|Which sentence uses "although" correctly?|Although it was late, I was not sleepy.|Although I was hungry, so I ate my tea.#I ate although because I was hungry.#It was late although so I slept.|Not being sleepy when it is late is surprising.
C|Which word best fills the gap? I took an umbrella ___ the sky looked grey.|because|although#if#or|The grey sky is the reason.
F|A conjunction can join two parts of a sentence.|true|That is what a conjunction does.
W|Tap the conjunction.|*Before* you go out, put your shoes on.|Before joins the two parts and tells us the order.
C|Which word best fills the gap? Wash your hands ___ you eat.|before|although#if not#but|Hands are washed first.
C|Which word is a conjunction?|although|quickly#garden#yellow|Although joins parts of a sentence.
` },

  { key: 'adverbs', name: 'Adverbs of time and cause',
    hint: 'Some adverbs tell us when something happens, such as soon, then and yesterday. Others show cause, such as so and therefore.',
    data: `
C|Which word tells us when?|soon|loudly#blue#under|Soon is about time.
C|Which word best fills the gap? We will eat ___.|soon|yesterday#ago#before that|We will is about the future.
C|Which word best fills the gap? I saw a fox ___.|yesterday|tomorrow#soon#next week|Saw is in the past.
W|Tap the word that tells us when.|We will visit Gran *tomorrow*.|Tomorrow tells us when.
W|Tap the word that tells us when.|I brushed my teeth *first*.|First tells us the order.
W|Tap the word that tells us when.|The film *then* began to play.|Then tells us when it began.
C|Which word best fills the gap? It rained hard, ___ the match was stopped.|therefore|yesterday#already#never|Therefore shows that the rain caused it.
F|The word "therefore" shows that one thing causes another.|true|Therefore means for that reason.
F|The word "tomorrow" tells us where something happens.|false|It tells us when.
C|Which word best fills the gap? Have you finished your work ___?|yet|ago#tomorrow#therefore|Yet asks about up to now.
C|Which word means "after a short time"?|soon|never#already#before|Soon means in a little while.
C|Which word shows cause?|therefore|yesterday#often#later|Therefore links a cause to what happens.
C|Which sentence has an adverb of time?|We swam later.|We swam fast.#We swam well.#We swam there.|Later tells us when.
W|Tap the word that tells us how often.|I *often* walk to school.|Often tells us how often.
C|Which word best fills the gap? Wait a moment, I am coming ___.|now|ago#yesterday#last week|Now means at this moment.
C|Which word means "at no time"?|never|often#soon#always|Never means not at any time.
C|Which word best fills the gap? She left an hour ___.|ago|soon#later#yet|Ago counts back from now.
W|Tap the word that tells us when.|The bus has *already* left.|Already tells us it happened before now.
F|In "Next, add the eggs", the word "next" tells us the order.|true|Next shows what to do after the last step.
C|Which word best fills the gap? Mix the flour. ___, add the milk.|Then|Ago#Yet#Never|Then shows the next step.
` },

  { key: 'prepositions', name: 'Prepositions',
    hint: 'A preposition shows where or when one thing is compared with another, such as under, on, behind, before and during.',
    data: `
C|Which word is a preposition?|under|happy#jump#slowly|Under tells us where.
C|Which word best fills the gap? The cat hid ___ the bed.|under|because#very#soon|Under shows where the cat hid.
C|Which word best fills the gap? The bird sat ___ the branch.|on|if#so#as|The bird rests on top of the branch.
W|Tap the preposition.|The dog ran *behind* the shed.|Behind tells us where the dog ran.
W|Tap the preposition.|We waited *near* the gate.|Near tells us where we waited.
W|Tap the preposition.|She put the key *in* her pocket.|In tells us where the key went.
W|Tap the preposition.|We were quiet *during* the film.|During tells us when.
F|The word "between" is a preposition.|true|It shows where something is.
F|The word "shout" is a preposition.|false|Shout is a verb.
C|Which word tells us when?|during|beside#under#behind|During is about time.
C|Which word best fills the gap? We have lunch ___ twelve o'clock.|at|on#in#under|We say at for a clock time.
C|Which word best fills the gap? My party is ___ Saturday.|on|at#in#under|We say on for a day.
C|Which word best fills the gap? It is cold ___ winter.|in|at#on#under|We say in for a season.
C|Which word best fills the gap? The ball rolled ___ the two chairs.|between|during#until#since|Between means in the space in the middle.
C|Which word best fills the gap? We can play ___ tea.|before|under#between#beside|Before tells us when.
C|Which word best fills the gap? The boat went ___ the bridge.|under|during#until#since|A boat passes below a bridge.
C|Which sentence has a preposition?|The frog is beside the pond.|The frog jumps very high.#The green frog croaks loudly.#The little frog is happy.|Beside tells us where the frog is.
W|Tap the preposition.|The mouse ran *through* the hole.|Through tells us the way it went.
C|Which word means the opposite of "above"?|below|beside#between#after|Below means lower down.
W|Tap the preposition.|I have not seen him *since* Monday.|Since tells us from what time.
` },

  { key: 'clauses', name: 'Main and subordinate clauses',
    hint: 'A main clause makes sense on its own. A subordinate clause adds to it but cannot stand alone, and often starts with when, if, because or although.',
    data: `
C|Which is a main clause?|The dog barked.|because it was late#when the bell rang#if you like|It makes sense on its own.
C|Which is a main clause?|We played chess.|although it was hot#before the film began#while Dad cooked|It is a whole idea by itself.
C|Which is a subordinate clause?|because I was hungry|I ate an apple.#The soup is hot.#We had lunch.|It does not make sense alone.
C|Which is a subordinate clause?|when the sun sets|The sky is red.#Owls wake up.#It gets dark.|It leaves us waiting for more.
F|A main clause makes sense on its own.|true|That is what makes it a main clause.
F|"Although she was tired" makes sense on its own.|false|We need to hear what happened anyway.
F|In "I smiled when I saw you", the words "I smiled" are the main clause.|true|I smiled makes sense by itself.
C|Which word often starts a subordinate clause?|because|happy#garden#jumped|Because starts a part that needs a main clause.
C|In "If it snows, we will sledge", which is the main clause?|we will sledge|If it snows#If it#it snows if|We will sledge makes sense alone.
C|In "Ben sang while he cooked", which is the subordinate clause?|while he cooked|Ben sang#Ben sang while#sang while he|While he cooked needs the rest.
C|In "We stayed in because it rained", which is the main clause?|We stayed in|because it rained#it rained#because it|We stayed in makes sense alone.
C|Which ending makes a subordinate clause? The cat purred ___.|when I stroked it|and it was soft#and then it slept#but the dog ran|When starts the subordinate clause.
W|Tap the word that starts the subordinate clause.|We clapped *when* the show ended.|When starts the subordinate clause.
W|Tap the word that starts the subordinate clause.|You may go out *if* you wear a hat.|If starts the subordinate clause.
W|Tap the word that starts the subordinate clause.|Priya kept running *although* she was tired.|Although starts the subordinate clause.
W|Tap the word that starts the subordinate clause.|I stayed in bed *because* I felt ill.|Because starts the subordinate clause.
C|Which sentence has a subordinate clause?|The baby cried until Mum came.|The baby cried and cried loudly.#The little baby cried at night.#The baby and the cat cried.|Until Mum came is a subordinate clause.
C|Which part can be a sentence by itself?|The kettle boiled.|while the kettle boiled#until the kettle boiled#if the kettle boiled|It is a main clause.
F|A subordinate clause can come before the main clause.|true|For example: When I woke, it was light.
C|Which word best fills the gap? ___ the bell goes, line up quietly.|When|And#But#Or|When makes the first part a subordinate clause.
` },

  { key: 'perfect', name: 'Has and have: the present perfect',
    hint: 'The present perfect uses has or have with a past form of the verb, such as I have eaten. It links something in the past to now.',
    data: `
C|Which word best fills the gap? I ___ finished my drawing.|have|has#am#is|We say I have.
C|Which word best fills the gap? She ___ lost her glove.|has|have#are#am|We say she has.
C|Which word best fills the gap? We ___ seen that film.|have|has#is#was|We say we have.
C|Which word best fills the gap? The bus ___ arrived.|has|have#are#were|The bus is one thing, so we use has.
C|Which sentence is correct?|He has gone out to play.|He have gone out to play.#He has went out to play.#He gone has out to play.|Has goes with gone.
C|Which sentence is correct?|I have eaten my lunch.|I has eaten my lunch.#I have ate my lunch.#I eaten have my lunch.|Have goes with eaten.
C|Which word best fills the gap? They have ___ a big den.|built|build#builds#building|Have built is the present perfect.
C|Which word best fills the gap? Mum has ___ a cake.|made|make#makes#making|Has made is the present perfect.
C|Which word best fills the gap? I have ___ a letter.|written|wrote#write#writes|We say have written.
C|Which word best fills the gap? Tom has ___ his bike.|ridden|rode#ride#rides|We say has ridden.
C|Which sentence uses the present perfect?|We have cleaned the car.|We cleaned the car.#We will clean the car.#We are cleaning the car.|It uses have with cleaned.
C|Which sentence uses the present perfect?|She has found a shell.|She found a shell.#She finds a shell.#She will find a shell.|It uses has with found.
W|Tap the helper word.|The children *have* planted some seeds.|Have helps the verb planted.
W|Tap the helper word.|My dad *has* fixed the gate.|Has helps the verb fixed.
W|Tap the verb that comes after have.|We have *packed* our bags.|Packed is the past form used with have.
F|"I have walked home" uses the present perfect.|true|It uses have with walked.
F|"They has gone" is correct.|false|It should be: They have gone.
F|"He walked home" uses the present perfect.|false|There is no has or have.
C|Which is the present perfect of "I break it"?|I have broken it.|I broke it.#I will break it.#I am breaking it.|Have broken is the present perfect.
C|Which word best fills the gap? Have you ___ your tea?|had|has#having#haves|We say have you had.
` },

  { key: 'a-or-an', name: 'A or an',
    hint: 'Use an before a word that starts with a vowel sound, such as an egg. Use a before a consonant sound, such as a dog.',
    data: `
C|Which word best fills the gap? ___ apple|an|a#some of#many|Apple starts with a vowel sound.
C|Which word best fills the gap? ___ banana|a|an#many#some of|Banana starts with a consonant sound.
C|Which word best fills the gap? ___ orange kite|an|a#many#these|Orange starts with a vowel sound.
C|Which word best fills the gap? ___ big elephant|a|an#many#those|Big comes next, and it starts with a consonant sound.
C|Which word best fills the gap? ___ old map|an|a#those#many|Old starts with a vowel sound.
C|Which word best fills the gap? ___ unicorn|a|an#many#these|Unicorn starts with a y sound.
C|Which word best fills the gap? ___ hour|an|a#many#those|The h is silent, so hour starts with a vowel sound.
C|Which word best fills the gap? ___ house|a|an#these#many|The h is heard, so we use a.
C|Which is correct?|an umbrella|a umbrella#an table#an window|Umbrella starts with a vowel sound.
C|Which is correct?|a rabbit|an rabbit#a insect#a oven|Rabbit starts with a consonant sound.
C|Which is correct?|an insect|a insect#an pencil#an garden|Insect starts with a vowel sound.
C|Which word can follow "an"?|owl|fox#bear#snake|Owl starts with a vowel sound.
C|Which word can follow "a"?|tiger|ant#otter#eagle|Tiger starts with a consonant sound.
F|We say "an igloo".|true|Igloo starts with a vowel sound.
F|We say "a ice cube".|false|It should be: an ice cube.
F|We say "a yellow egg cup".|true|The next word is yellow, which starts with a consonant sound.
W|Tap the word that is wrong.|I ate *a* egg for tea.|It should be an egg.
W|Tap the word that is wrong.|She saw *an* dog in the park.|It should be a dog.
C|Which sentence is correct?|He drew an octopus and a crab.|He drew a octopus and a crab.#He drew an octopus and an crab.#He drew a octopus and an crab.|Octopus needs an, and crab needs a.
C|Which sentence is correct?|I found a shell and an old coin.|I found an shell and a old coin.#I found a shell and a old coin.#I found an shell and an old coin.|Shell needs a, and old needs an.
` },
];
