// Year 2 grammar questions. Same line format as bank-y4-grammar.js. Short sentences for ages 6 to 7.

export const Y2_GRAMMAR = [
  { key: 'word-classes', name: 'Nouns, verbs, adjectives and adverbs',
    hint: "A noun names a person, place or thing. A verb is a doing word. An adjective describes a noun. An adverb tells us how something is done.",
    data: `
C|Which word is a noun?|dog|run#big#slowly|A dog is a thing, so it is a noun.
C|Which word is a verb?|jump|table#red#happy|Jump is something you do.
C|Which word is an adjective?|soft|sing#chair#quickly|Soft describes how something feels.
W|Tap the noun.|The *cat* is sleeping.|A cat is a thing, so it is a noun.
W|Tap the verb.|Ben *kicks* hard.|Kicks is what Ben does.
W|Tap the adjective.|I have a *red* hat.|Red describes the hat.
F|The word "school" is a noun.|true|A school is a place.
C|Which word is an adverb?|slowly|slow#snail#crawl|Slowly tells us how something moves.
W|Tap the adverb.|Mum spoke *softly* to me.|Softly tells us how Mum spoke.
C|Which word is a verb in "The frog hops"?|hops|frog#The#pond|Hops is what the frog does.
C|Which word best fills the gap? The ___ sun made us hot.|bright|run#quickly#sing|Bright is an adjective that describes the sun.
F|The word "happily" describes how something is done.|true|Happily is an adverb.
W|Tap the adjective.|The *tiny* mouse ran away.|Tiny describes the mouse.
C|Which word is not a noun?|sing|table#apple#girl|Sing is a doing word.
C|Which word best fills the gap? The children sang ___.|loudly|noisy#song#sing|Loudly tells us how they sang.
W|Tap the verb.|Two birds *fly* over the big house.|Fly is what the birds do.
C|Which word is an adjective in "A kind girl helped me"?|kind|girl#helped#me|Kind describes the girl.
C|Which sentence has an adverb?|The boy ran quickly.|The boy ran home.#The boy has a dog.#The big boy ran.|Quickly tells us how the boy ran.
F|In "The dog barks", the word "barks" is a noun.|false|Barks is what the dog does, so it is a verb.
C|Which word can be a verb and a noun?|drink|happy#slowly#blue|You can drink, and you can have a drink.
` },

  { key: 'noun-phrases', name: 'Describing with noun phrases',
    hint: "A noun phrase is a noun with words that tell us more about it, such as the blue butterfly or the man in the moon.",
    data: `
C|Which tells us more about the cat?|the fluffy black cat|the cat over there#this is a cat#that one cat|Fluffy and black tell us more.
C|Which word best describes a lemon?|sour|running#jump#softly|A lemon tastes sour.
C|Which group of words is a noun phrase?|the big red bus|ran very fast away#jumping up and down#and so happily|It is a noun with words about it.
W|Tap the noun in this noun phrase.|a tall green *tree*|Tree is the thing being described.
C|Which word best fills the gap? a ___ kitten|tiny|under#and#walks|Tiny describes the kitten.
F|"A shiny new bike" is a noun phrase.|true|Shiny and new describe the bike.
C|Choose the best words for the gap: the girl ___|with curly hair|runs and#very slow#because of|It tells us which girl.
C|Which phrase describes the dog best?|the small brown dog with a long tail|the dog#a dog here#that one|It gives the most detail.
C|Which word could describe the sea?|deep|swim#boat#quickly|Deep is an adjective for the sea.
C|Which phrase tells us where the fish is?|the fish in the pond|the small orange fish#the very big fish#a shiny gold fish|In the pond tells us where.
F|"Very quickly" is a noun phrase.|false|It has no noun.
C|Which is the best noun phrase for a snowman?|a cold white snowman with a carrot nose|snowman a#the is snowman#snowman very|The words are in the right order.
W|Tap the word that describes the colour.|the *yellow* rubber duck|Yellow is the colour.
C|Which word best fills the gap? the house ___ the blue door|with|and#but#or|With the blue door tells us which house.
C|Which is in the correct order?|a big old tree|a tree big old#old a tree big#big tree a old|The describing words go before the noun.
C|Which phrase uses two adjectives?|the soft, warm blanket|the blanket on the bed#a blanket#my blanket here|Soft and warm are both adjectives.
F|In "the man with a tall hat", the words "with a tall hat" tell us more about the man.|true|They help us know which man.
C|Which noun phrase fits this sentence best? ___ roared loudly.|The huge angry lion|The tiny quiet mouse#The soft white pillow#A flat blue plate|Lions roar.
C|Which sentence has the longest noun phrase?|I saw a tiny green frog on a leaf.|I saw a frog.#I saw it.#I saw two frogs.|The frog is described in most detail.
C|Which words could go after "the boy" to say which boy?|in the yellow coat|and run fast#is very#but slowly|It picks out one boy.
` },

  { key: 'sentence-types', name: 'Statements, questions, exclamations and commands',
    hint: "A statement tells. A question asks. An exclamation shows strong feeling and starts with What or How. A command tells someone to do something.",
    data: `
C|Which sentence is a question?|Where is my shoe?|My shoe is here.#Put on your shoe.#What a smelly shoe!|A question asks something.
C|Which sentence is a command?|Shut the door.|Is the door shut?#The door is shut.#What a big door!|A command tells someone to do something.
C|Which sentence is a statement?|The sky is blue.|Is the sky blue?#Look at the sky.#How blue the sky is!|A statement tells us something.
C|Which sentence is an exclamation?|What a lovely day it is!|Is it a lovely day?#It is a lovely day.#Go outside.|It starts with What and shows feeling.
F|A question ends with a question mark.|true|This shows that something is being asked.
C|What kind of sentence is this? Sit down.|a command|a question#a statement#an exclamation|It tells someone what to do.
C|What kind of sentence is this? Do you like apples?|a question|a command#a statement#an exclamation|It asks something.
C|What kind of sentence is this? I like apples.|a statement|a question#a command#an exclamation|It tells us something.
C|What kind of sentence is this? How fast you ran!|an exclamation|a question#a command#a statement|It starts with How and shows surprise.
C|Which word could start a question?|Why|Put#The#My|Why is used to ask.
C|Which sentence is a command?|Wash your hands.|Your hands are dirty.#Are your hands clean?#What dirty hands you have!|Wash is telling you what to do.
F|A command often starts with a verb.|true|For example: Run, Sit, Stop.
C|Which sentence is a statement?|We went to the park.|Did we go to the park?#Go to the park.#What a fun park!|It tells what happened.
W|Tap the verb that gives the command.|Please *close* your book.|Close tells you what to do.
C|Turn into a question: It is raining.|Is it raining?|It is raining!#Rain it is.#Look at the rain.|The words swap places to ask.
C|Which sentence is an exclamation?|How tall that tree is!|How tall is that tree?#That tree is tall.#Climb that tree.|It shows surprise and does not ask.
C|Which sentence is a question?|Can you help me|Help me#You can help me#How kind you are|It asks for an answer.
F|"What time is it" is an exclamation.|false|It is asking something, so it is a question.
C|A teacher wants the class to line up. Which is a command?|Line up by the door.|Are you lined up?#We are lined up.#What a neat line!|It tells the class what to do.
C|Which sentence is not a question?|I know who it is.|Who is there?#Where are you going?#When is lunch?|It tells us something.
` },

  { key: 'tense', name: 'Past and present',
    hint: "The present tense is for now. The past tense is for before. Many past tense verbs end in -ed, but some change, such as go and went.",
    data: `
C|Which sentence is in the past?|I played football.|I play football.#I am playing football.#I like football.|Played happened before.
C|Which sentence is in the present?|She sings a song.|She sang a song.#She was singing.#She sang loudly.|Sings is happening now.
C|What is the past of "walk"?|walked|walking#walks#will walk|Add -ed.
C|What is the past of "jump"?|jumped|jumps#jumping#jumpt|Add -ed.
C|Which word fills the gap? Yesterday I ___ my room.|tidied|tidy#tidies#tidying|Yesterday means the past.
C|Which word fills the gap? Today the baby ___ milk.|drinks|drank#drinking#did drank|Today means now.
F|"I ate my lunch" is about the past.|true|Ate is the past of eat.
C|What is the past of "go"?|went|goed#going#goes|Go changes to went.
C|What is the past of "see"?|saw|seed#seen#seeing|See changes to saw.
C|Which sentence is correct?|We were playing outside.|We was playing outside.#We is playing outside.#We be playing outside.|We goes with were.
C|Which word fills the gap? Now Sam ___ reading.|is|was#were#be|Now means the present.
C|What is the past of "run"?|ran|runned#running#runs|Run changes to ran.
F|"She is swimming" is happening now.|true|Is swimming is the present.
C|Which sentence is in the past?|The boys were laughing.|The boys are laughing.#The boys laugh.#The boys like to laugh.|Were laughing was before.
C|Change to the past: "I hop."|I hopped.|I hoped.#I hopping.#I hops.|Double the p, then add -ed.
C|What is the past of "make"?|made|maked#makes#making|Make changes to made.
C|Which sentence is correct?|Last week we visited the zoo.|Last week we visit the zoo.#Last week we visiting the zoo.#Last week we are visiting the zoo.|Last week needs the past.
C|What is the past of "carry"?|carried|carryed#carries#carrying|Change y to i and add -ed.
C|Which word fills the gap? While I ___ tea, the phone rang.|was making|am making#make#making|Both things happened before.
F|"He goed home" is correct.|false|The right word is went.
` },

  { key: 'conjunctions', name: 'Joining words',
    hint: "Joining words link ideas. Use and to add, but to show a difference, or to give a choice, because to give a reason, when and if to say when or what if.",
    data: `
C|Which word joins these? I like jam ___ I do not like honey.|but|because#or#when|But shows a difference.
C|Which word fills the gap? I have a cat ___ a dog.|and|but#because#if|And adds another thing.
C|Which word gives a reason? I wore a coat ___ it was cold.|because|but#or#and|Because tells us why.
C|Which word gives a choice? Would you like milk ___ juice?|or|because#but#when|Or gives a choice.
W|Tap the joining word.|I sing *and* I dance.|And joins the two ideas.
W|Tap the joining word.|I was tired *but* I stayed up.|But joins the two ideas.
C|Which word fills the gap? We will play outside ___ it stops raining.|when|but#or#and|When tells us the time.
F|"Because" is used to give a reason.|true|It tells us why.
C|Which word fills the gap? You can have a sweet ___ you eat your peas.|if|or#but#and|If says what must happen first.
C|Which sentence is correct?|I smiled because I was happy.|I smiled but I was happy.#I smiled or I was happy.#I because smiled happy.|Being happy is the reason.
C|Which word fills the gap? The sun was out ___ it was still cold.|but|because#if#or|But shows something unexpected.
C|Which word joins these best? Tom is tall ___ his sister is short.|but|because#if#when|The two ideas are different.
W|Tap the word that gives the reason.|He cried *because* he fell over.|Because tells us why.
C|Which word fills the gap? Take a hat ___ it is sunny.|if|but#or#and|You only need it if it is sunny.
C|Which word fills the gap? Is your bag red ___ blue?|or|but#because#when|It is asking you to choose.
C|Which sentence uses "and" correctly?|I ran and I jumped.|I ran and because.#And I ran and.#I and ran jumped.|And joins two full ideas.
F|"But" is used to add the same kind of idea.|false|But shows a difference.
C|Which word fills the gap? I will clean up ___ I have finished painting.|when|or#but#and|Cleaning happens at that time.
C|Which is the best ending? I could not sleep ___|because it was too noisy.|and it was a bed.#or the night.#but I shut my eyes and slept.|It gives a good reason.
C|Which word fills the gap? We stayed in ___ the storm was loud.|because|but#or#and|The storm is the reason.
` },
];
