// Year 5 grammar questions. Same line format as bank-y4-grammar.js.

export const Y5_GRAMMAR = [
  { key: 'relative', name: 'Relative clauses',
    hint: "A relative clause adds detail about a noun. It starts with who, which, that, whose, where or when.",
    data: `
C|Which word starts a relative clause about a person?|who|which#where#when|Who is used for people.
C|Which word starts a relative clause about a thing?|which|who#whose#when|Which is used for things.
W|Tap the relative pronoun.|The boy *who* won the race smiled.|Who starts the clause about the boy.
W|Tap the relative pronoun.|The book *which* I borrowed is funny.|Which starts the clause about the book.
C|Choose the word: The woman ___ lives next door is a vet.|who|which#where#when|A woman is a person, so who.
C|Choose the word: The cat, ___ was black, hid under the bed.|which|who#whose#where|A cat is a thing or animal, so which.
C|Choose the word: This is the house ___ I was born.|where|who#whose#which|Where is used for places.
C|Choose the word: Monday is the day ___ we start our trip.|when|where#who#whose|When is used for times.
C|Choose the word: The girl ___ bag was stolen told a teacher.|whose|who#which#where|Whose shows ownership.
C|Which sentence contains a relative clause?|The dog that barked was Max's.|The dog barked loudly.#Max has a dog.#Barking dogs are loud.|That barked adds detail about the dog.
F|A relative clause gives extra information about a noun.|true|It tells us more about the noun.
F|"Whose" shows that something belongs to someone.|true|Whose shows ownership.
C|Which word fits? The teacher ___ I met was kind.|that|which#where#whose|That can be used for people or things.
C|Which is the relative clause? The man who sold apples waved.|who sold apples|The man who#waved#apples waved|It starts with who and tells us about the man.
C|Which sentence is punctuated correctly?|My uncle, who lives in Wales, is a farmer.|My uncle who, lives in Wales is a farmer.#My uncle, who lives in Wales is, a farmer.#My, uncle who lives in Wales, is a farmer.|Commas go either side of the extra information.
C|Which sentence has a relative clause telling us where?|This is the park where we play.|This is the park.#We play in the park.#The park is big.|Where we play is the relative clause.
C|Which sentence joins these? I have a bike. It is red.|I have a bike that is red.|I have a bike red.#I have a bike it is red.#I have a bike, red it.|That is red adds detail about the bike.
C|Which sentence joins these? She met a girl. The girl plays chess.|She met a girl who plays chess.|She met a girl which plays chess.#She met a girl where plays chess.#She met a girl whose plays chess.|Who is used for a person.
C|Which word could replace "that" in: The book that I read was long.|which|who#where#whose|Which can replace that for things.
C|Which sentence is correct?|The boy whose kite flew away cried.|The boy who kite flew away cried.#The boy which kite flew away cried.#The boy where kite flew away cried.|Whose shows the kite belongs to the boy.
` },

  { key: 'modals', name: 'Modal verbs and adverbs',
    hint: "Modal verbs such as can, could, will, would, should, may, might and must show how likely or certain something is. So do adverbs such as perhaps and surely.",
    data: `
C|Which word is a modal verb?|might|jumped#quickly#happy|Might is a modal verb.
W|Tap the modal verb.|You *must* wear a coat.|Must shows a strong rule.
W|Tap the modal verb.|It *might* rain later.|Might shows a possibility.
C|Which sentence is the most certain?|It will rain.|It might rain.#It could rain.#It may rain.|Will shows it is certain.
C|Which sentence is the least certain?|It might rain.|It will rain.#It must be raining.#It is raining.|Might shows a possibility, not a fact.
C|Which adverb shows possibility?|perhaps|loudly#quickly#slowly|Perhaps means maybe.
C|Choose the modal verb: You ___ not run in the corridor.|must|might#could#may|Must shows a rule.
C|Which modal verb shows a strong obligation?|must|may#might#could|Must is the strongest.
C|Which sentence shows the speaker is sure?|I will definitely win.|I might win.#I could win.#Perhaps I will win.|Will and definitely show certainty.
C|Complete: If I trained harder, I ___ win.|could|did#am#was|Could shows a possibility.
C|Which sentence uses a modal verb?|She can swim.|She swims.#She is swimming.#She swam.|Can is a modal verb.
C|Which sentence uses an adverb of possibility?|Perhaps we will visit Gran.|We will visit Gran.#We visit Gran often.#Gran is kind.|Perhaps shows it is possible.
C|Which word is NOT a modal verb?|walk|should#could#would|Walk is an ordinary verb.
C|Which sentence gives advice?|You should drink more water.|You drank water.#You are drinking water.#You drink water.|Should gives advice.
C|Which sentence is the most uncertain?|Maybe it could snow.|It will snow.#It must snow.#It snows.|Maybe and could both show uncertainty.
F|"Might" shows something is possible but not certain.|true|Might means it could happen.
F|"Will" is less certain than "might".|false|Will is more certain.
C|Fill the gap: You ___ finish your homework before you play. (a rule)|must|might#perhaps#maybe|Must shows a rule.
C|Which adverb shows certainty? ___, it will be sunny.|Surely|Perhaps#Maybe#Possibly|Surely means certainly.
C|Choose the modal verb: I ___ like some juice, please.|would|did#is#was|Would is a polite modal verb.
` },

  { key: 'perfect', name: 'Present and past perfect',
    hint: "The present perfect uses has or have with a past form (I have eaten). The past perfect uses had (I had eaten).",
    data: `
C|Which sentence is in the present perfect?|I have finished my book.|I finish my book.#I finished my book.#I am finishing my book.|Have plus finished makes the present perfect.
C|Which sentence is in the present perfect?|She has painted a picture.|She paints a picture.#She painted a picture.#She will paint a picture.|Has plus painted.
W|Tap the helper verb.|They *have* arrived.|Have is the helper verb.
W|Tap the helper verb.|She *had* locked the door.|Had is the helper verb.
C|Which sentence is in the past perfect?|He had left before I arrived.|He has left before I arrive.#He leaves before I arrive.#He left.|Had plus left.
C|Complete: I have ___ my lunch.|eaten|ate#eat#eating|We say have eaten.
C|Complete: She has ___ to school.|walked|walk#walking#walks|Has plus walked.
C|Complete: They had ___ the game before the bell rang.|finished|finish#finishing#finishes|Had plus finished.
C|Complete: We have ___ the film twice.|seen|saw#see#seeing|We say have seen.
C|Complete: He had ___ his homework.|done|did#do#doing|We say had done.
C|Which helper verb is used in the past perfect?|had|has#have#will|Had is the past perfect helper.
C|Which helper verb goes with "he" in the present perfect?|has|have#had#will|He has.
C|Which helper verb goes with "they" in the present perfect?|have|has#had#will|They have.
C|Which sentence is correct?|I have lived here for ten years.|I have lived here since ten years.#I has lived here ten years.#I am living here ten years.|Have lived for ten years.
C|Which sentence is in the past perfect?|The film had started when we got there.|The film starts when we get there.#The film has started.#The film is starting.|Had started.
C|Which sentence is NOT in the perfect form?|She sings every day.|She has sung.#She had sung.#They have sung.|Sings is the simple present.
F|"I have eaten" is in the present perfect.|true|Have plus eaten.
F|"I had eaten" is in the present perfect.|false|It is in the past perfect.
C|Which sentence shows an action finished before another past action?|She had packed before we arrived.|She packs before we arrive.#She is packing.#She will pack.|Had packed happened first.
C|Complete: By the time we got home, the cat ___ eaten the fish.|had|has#have#will|Past perfect uses had.
` },

  { key: 'linking', name: 'Linking ideas',
    hint: "Words such as firstly, meanwhile, later, however and therefore link ideas across sentences and paragraphs.",
    data: `
C|Which word links ideas to show time?|meanwhile|however#therefore#nearby|Meanwhile shows time.
C|Which word shows order?|firstly|however#nearby#therefore|Firstly starts a list in order.
C|Which word shows place?|nearby|firstly#meanwhile#however|Nearby tells us where.
C|Which word shows a contrast? ___, I did not win.|However|Firstly#Nearby#Later|However shows a contrast.
C|Which word shows a result? It rained, ___ we stayed in.|therefore|however#firstly#nearby|Therefore shows a result.
C|Which word links best? We packed our bags. ___, we set off.|Then|However#Nearby#Whose|Then shows what happened next.
C|Which opener shows what happens next?|Next|However#Nearby#Despite|Next shows order.
C|Sam has a dog. ___ is called Rex.|It|They#We#You|It stands for the dog.
C|Which pair of sentences links well?|Dan was late. Therefore, he missed the bus.|Dan was late. Nearby, he missed the bus.#Dan was late. Firstly, he missed the bus.#Dan was late. Whose, he missed the bus.|Therefore shows a result.
W|Tap the word that links the two ideas in time.|We had lunch. *Afterwards*, we played outside.|Afterwards shows time.
W|Tap the word that shows a contrast.|It was cold. *However*, we went swimming.|However shows a contrast.
W|Tap the word that shows place.|*Nearby*, a river flowed.|Nearby tells us where.
C|Which fits? I like pizza. ___, I do not like olives.|However|Therefore#Firstly#Meanwhile|However shows a contrast.
C|Which fits? It was late. ___, everyone went home.|Eventually|However#Nearby#Whose|Eventually shows time.
C|Which opener shows the first point? ___, we need food.|Firstly|However#Meanwhile#Nearby|Firstly begins a list.
C|Mum cooked and, at the same time, Dad laid the table. Which word means "at the same time"?|Meanwhile|Afterwards#Therefore#However|Meanwhile shows two things happening at the same time.
C|Which word shows the end? ___, we all went home.|Finally|Firstly#Meanwhile#Nearby|Finally shows the end.
F|"However" shows a contrast.|true|However means but.
F|"Therefore" shows a place.|false|It shows a result.
C|We saw lions. ___, we saw zebras.|In addition|However#Therefore#Meanwhile|In addition adds information.
` },

  { key: 'clauses', name: 'Clauses and conjunctions',
    hint: "A main clause makes sense on its own. A subordinate clause needs a main clause. Conjunctions such as because, although, if and when join clauses.",
    data: `
C|Which word is a conjunction?|because|quickly#under#happy|Because joins clauses.
W|Tap the conjunction.|I stayed in *because* it was raining.|Because joins the two clauses.
W|Tap the conjunction.|We will go out *if* the rain stops.|If joins the two clauses.
W|Tap the conjunction.|*Although* it was cold, we played outside.|Although starts the first clause.
C|Which is the main clause? I was late because the bus broke down.|I was late|because the bus broke down#the bus#broke down|It makes sense on its own.
C|Which is the subordinate clause? I was late because the bus broke down.|because the bus broke down|I was late#I#bus|It needs the main clause.
C|Which conjunction shows a contrast? She was tired ___ she kept running.|but|because#so#if|But shows a contrast.
C|Which conjunction shows a reason? He cried ___ he was hurt.|because|but#or#and|Because gives the reason.
C|Which conjunction shows a condition? ___ you practise, you will improve.|If|Although#But#Or|If shows a condition.
C|Which conjunction shows time? Wash your hands ___ you eat.|before|although#because#but|Before shows time.
C|Which sentence is a complex sentence?|I stayed home because it rained.|I stayed home.#It rained.#I stayed home and it rained.|It has a main and a subordinate clause.
C|Which sentence is a compound sentence?|I like tea, but she likes juice.|I like tea because it is hot.#Although I like tea, I drink juice.#When it rains, I stay in.|It joins two main clauses with but.
C|Which could NOT be a sentence on its own?|when the bell rang|the bell rang#we went home#she smiled|When the bell rang needs more.
C|Choose the conjunction: I wanted to go ___ I was too tired.|but|because#if#when|But shows a contrast.
C|Choose the conjunction: ___ it was sunny, we wore hats.|Because|But#Or#So|Because gives the reason.
C|Choose the conjunction: You can have tea ___ coffee.|or|because#although#when|Or gives a choice.
C|Choose the conjunction: I ran fast, ___ I still missed the bus.|but|because#if#or|But shows a contrast.
F|A main clause can make sense on its own.|true|It is a complete idea.
F|A subordinate clause can stand alone as a sentence.|false|It needs a main clause.
C|Which sentence starts with the subordinate clause?|Although it was late, we kept playing.|We kept playing although it was late.#We kept playing.#It was late.|Although it was late comes first.
` },
];
