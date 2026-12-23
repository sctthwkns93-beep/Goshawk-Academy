// Year 6 grammar questions. Same line format as bank-y4-grammar.js.
// Not used by the app yet: Year 6 English is switched on in topics.js once all its banks are written.

export const Y6_GRAMMAR = [
  { key: 'formality', name: 'Formal and informal language',
    hint: "Formal language is used in letters and reports to people you do not know well. It avoids slang and contractions.",
    data: `
C|Which sentence is the most formal?|I would like to request a refund.|Can I have my money back?#Give us the cash back.#I want my money back, yeah?|It is polite and has no slang.
C|Which word is more formal than "ask"?|enquire|chat#yell#moan|Enquire is used in formal writing.
F|Contractions such as "can't" and "won't" are best avoided in formal writing.|true|Formal writing uses cannot and will not.
C|Which is the most formal way to start a letter?|Dear Sir or Madam,|Hiya!#Hey there,#Alright mate,|This is used when you do not know the name.
C|Which word is informal?|kids|children#pupils#infants|Kids is the everyday word.
C|Which word is more formal than "get"?|receive|grab#nab#bag|Receive is a formal choice.
F|A text to a close friend usually needs formal language.|false|Friends can be spoken to informally.
C|Choose the formal word: We will ___ the fault.|investigate|have a nose at#poke at#eyeball|Investigate is formal.
C|Which sentence would suit a school report?|Sam has made excellent progress.|Sam's smashing it!#Sam is well good now.#Sam's doing loads better, honest.|Reports are written formally.
C|Which word is more formal than "buy"?|purchase|snap up#pick up#splash out on|Purchase is formal.
C|Which phrase is the formal version of "find out"?|discover|suss out#dig up#get the gist|Discover is a formal single word.
C|Which sentence is informal?|We had a brilliant time, didn't we?|The visit was most enjoyable.#We greatly appreciated your hospitality.#The event was a success.|The question tag and contraction make it chatty.
C|Which is the most formal way to end a letter to someone you have not named?|Yours faithfully,|See you soon,#Love from,#Cheers,|Yours faithfully goes with Dear Sir or Madam.
C|Which word is more formal than "need"?|require|want#fancy#be after|Require is used in formal writing.
C|Rewrite formally: "The match got called off."|The match was cancelled.|The match got axed.#They binned the match.#The match is off, sorry.|Cancelled is formal and clear.
C|Which notice is written formally?|Visitors are requested to report to reception.|Pop into reception first, OK?#Head to the front desk, guys.#Don't just walk in!|Are requested to is formal.
C|Which word is more formal than "also" at the start of a sentence?|Furthermore|Plus#And another thing#Oh and|Furthermore is used in formal writing.
F|Formal writing often uses the passive voice, such as "Food may not be eaten here."|true|The passive sounds less personal.
C|Which phrase is the most formal?|We regret to inform you|Sorry to say#Bad news, I'm afraid#Guess what|It is a standard formal phrase.
C|You are writing to a head teacher about a lost coat. Which is best?|I am writing to report a missing coat.|My coat's gone walkabout.#Someone's nicked my coat!#Where's my coat gone then?|It is clear, polite and formal.
` },

  { key: 'passive', name: 'Active and passive voice',
    hint: "In the active voice the subject does the action. In the passive voice the subject has the action done to it, often followed by by.",
    data: `
C|Which sentence is in the passive voice?|The ball was kicked by Ali.|Ali kicked the ball.#Ali is kicking the ball.#Ali will kick the ball.|The ball has the action done to it.
C|Which sentence is in the active voice?|The dog chased the cat.|The cat was chased by the dog.#The cat was being chased.#The cat had been chased.|The dog, the subject, does the chasing.
F|"The window was broken" is in the passive voice.|true|The window had something done to it.
F|"Mia painted the fence" is in the passive voice.|false|Mia does the action, so it is active.
C|Choose the passive: The chef cooked the meal.|The meal was cooked by the chef.|The chef was cooking the meal.#The chef has cooked the meal.#The meal cooked the chef.|The meal moves to the front.
C|Which word often comes before the doer in a passive sentence?|by|with#from#to|For example, by the chef.
W|Tap the word that shows who did the action.|The trophy was won by *Priya.*|Priya did the winning.
C|Choose the active: The song was sung by the choir.|The choir sang the song.|The song is sung by the choir.#The song was being sung.#The choir was sung.|The choir does the singing.
C|Complete the passive: The letters ___ posted yesterday.|were|was#did#have|Letters is plural, so were.
C|Which sentence does not tell us who did the action?|My bike was stolen.|A thief stole my bike.#My bike was stolen by a thief.#Someone stole my bike.|The passive can leave out the doer.
C|Which is the passive of "A storm damaged the roof"?|The roof was damaged by a storm.|The roof damaged a storm.#A storm was damaging the roof.#The storm has damaged the roof.|The roof is now the subject.
W|Tap the subject of this passive sentence.|The *cake* was eaten by my brother.|The cake is the subject, though it did nothing.
F|A passive sentence uses a form of "be" with a verb such as broken, taken or made.|true|For example, was taken.
C|Which sentence is passive?|The winner will be announced soon.|The judges will announce the winner soon.#The winner will arrive soon.#The judges are deciding.|The winner has the action done to it.
C|Which is the passive of "Someone has locked the gate"?|The gate has been locked.|The gate has locked.#Someone had locked the gate.#The gate is locking.|Has been locked keeps the same tense.
C|Which sentence is active?|The team was training hard.|The team was coached by Mr Shah.#The match was won.#The players were cheered.|The team is doing the training.
C|Why might a science report say "The water was heated"?|The action matters more than who did it.|It is more exciting.#It names the scientist.#It is a question.|The passive keeps the focus on the action.
C|Which is the passive of "The children are planting trees"?|Trees are being planted by the children.|Trees were planted by the children.#Trees are planting the children.#The children have planted trees.|Are being keeps the present tense.
C|Which sentence is NOT passive?|The cat was asleep on the bed.|The cat was fed by Tom.#The cat was chased outside.#The cat was found in a shed.|Was asleep describes the cat. Nothing is done to it.
C|Which sentence hides who made the mistake?|Mistakes were made.|I made mistakes.#We all made mistakes.#Dan made a mistake.|The passive leaves out the doer.
` },

  { key: 'subjectobject', name: 'Subject and object',
    hint: "The subject is who or what does the verb. The object is who or what the verb is done to.",
    data: `
W|Tap the subject.|The *dog* buried a bone.|The dog does the burying.
W|Tap the object.|The dog buried a *bone.*|The bone is what was buried.
C|What is the subject? "Ella reads comics."|Ella|reads#comics#none of them|Ella does the reading.
C|What is the object? "Ella reads comics."|comics|Ella#reads#none of them|Comics are what is read.
F|The object is the person or thing that does the verb.|false|That is the subject.
W|Tap the verb.|The farmer *feeds* the hens.|Feeds is the action.
C|What is the object? "Grandad baked a pie."|a pie|Grandad#baked#Grandad baked|The pie is what was baked.
C|What is the subject? "After lunch, the class painted masks."|the class|lunch#masks#painted|The class does the painting.
C|Which pronoun can be a subject?|she|her#him#them|She does the verb: she ran.
C|Which pronoun can be an object?|us|we#they#I|The verb is done to us: they saw us.
C|Which sentence is correct?|Maya and I went home.|Maya and me went home.#Me and Maya went home.#Her and me went home.|I is used in the subject.
C|Which sentence is correct?|Gran waved at Leo and me.|Gran waved at Leo and I.#Gran waved at I and Leo.#Gran waved at we.|Me is used in the object.
W|Tap the subject.|Down the hill rolled the *barrel.*|The barrel does the rolling, even though it comes last.
F|Every sentence must have an object.|false|"The baby slept." has no object.
C|Which sentence has no object?|The bird sang.|The bird ate a worm.#The bird built a nest.#The bird saw a cat.|Nothing has the singing done to it.
W|Tap the object.|The *puzzle* Jack solved quickly.|Jack solved the puzzle, so the puzzle is the object.
C|What is the subject? "The smell of fresh bread filled the shop."|The smell of fresh bread|fresh bread#the shop#filled|The whole noun phrase is the subject.
C|What is the object? "The keeper finally saved the last penalty."|the last penalty|The keeper#finally#saved|The penalty is what was saved.
C|In "The cat was chased by a fox", what is the subject?|The cat|a fox#chased#by a fox|In the passive the subject has the action done to it.
C|In "Give Sam the ball", what is being given?|the ball|Sam#Give#you|The ball is the thing given.
` },

  { key: 'subjunctive', name: 'The subjunctive and question tags',
    hint: "The subjunctive is used in very formal wishes and suggestions: If I were you. A question tag is the short question on the end: isn't it?",
    data: `
C|Choose the question tag: It's cold today, ___?|isn't it|is it#doesn't it#wasn't it|A positive sentence takes a negative tag.
C|Choose the question tag: You can swim, ___?|can't you|can you#don't you#aren't you|The tag repeats the verb can.
C|Choose the question tag: She isn't here, ___?|is she|isn't she#does she#was she|A negative sentence takes a positive tag.
F|Question tags are more common in informal speech than in formal writing.|true|They sound chatty.
C|Choose the question tag: They play netball, ___?|don't they|aren't they#do they#haven't they|Play uses do in the tag.
C|Choose the formal form: If I ___ you, I would rest.|were|was#am#be|If I were is the subjunctive.
C|Choose the question tag: We've met before, ___?|haven't we|have we#didn't we#aren't we|The tag repeats have.
C|Choose the question tag: Tom went home, ___?|didn't he|wasn't he#doesn't he#hasn't he|Went is past, so did.
C|Which sentence uses the subjunctive?|I wish it were summer.|I wish it was summer.#It is summer now.#Summer will come.|Were after it is the subjunctive.
C|Which sentence is the most formal?|If she were here, she would help.|If she was here, she'd help.#She's not here, is she?#She'd help if she's here.|Were and the full words are formal.
C|Choose the formal form: The head asked that every child ___ on time.|be|is#was#being|After asked that, the subjunctive uses be.
C|Choose the question tag: You won't forget, ___?|will you|won't you#do you#did you|Won't takes will.
F|"If he were taller, he could reach" uses the subjunctive.|true|Were is used with he in an imagined situation.
C|Which tag is correct? The boys weren't late, ___?|were they|weren't they#was they#did they|Weren't takes were.
C|Choose the formal form: It is vital that he ___ told today.|be|is#was#being|It is vital that is followed by be.
C|Which sentence uses the subjunctive?|I suggest that she arrive early.|She arrives early.#I think she arrived early.#Does she arrive early?|Arrive, not arrives, is the subjunctive.
C|Choose the question tag: Nobody saw us, ___?|did they|didn't they#did he not#was it|Nobody is negative, so the tag is positive.
C|Choose the question tag: Let's go now, ___?|shall we|will you#don't we#isn't it|Let's takes shall we.
C|Which sentence is correct in formal English?|Were I rich, I would buy a farm.|Was I rich, I would buy a farm.#Am I rich, I would buy a farm.#Be I rich, I would buy a farm.|Were I means if I were.
C|Which is formal writing least likely to use?|a question tag|a full sentence#the subjunctive#a passive verb|Question tags belong to speech.
` },

  { key: 'cohesion', name: 'Linking sentences and paragraphs',
    hint: "Writers link ideas with adverbials such as however and as a result, by repeating a key word, or by using pronouns and words such as this.",
    data: `
C|Which word shows a contrast?|However|Also#Then#Next|However introduces a different idea.
C|Which phrase shows a result?|As a result|For instance#Meanwhile#In the same way|It links a cause to what happened.
C|Which word shows time passing?|Later|Although#Because#Instead|Later moves the story on in time.
C|Which phrase introduces an example?|For instance|In contrast#After all that#Even so|For instance gives an example.
F|"Meanwhile" shows that two things happen at about the same time.|true|It links events happening together.
C|Choose the best link: It rained all day. ___, the pitch was flooded.|Consequently|However#For example#On the other hand|The rain caused the flood.
C|Choose the best link: The hill was steep. ___, we reached the top.|Nevertheless|Therefore#For example#Similarly|We managed it despite the steep hill.
C|Choose the best link: Sharks are fish. ___, whales are mammals.|On the other hand|As a result#Therefore#For instance|It contrasts two animals.
C|Which word means "also"?|Moreover|However#Instead#Otherwise|Moreover adds another point.
C|What does "it" refer to? "Sam found a box. It was locked."|the box|Sam#a key#the lock|The pronoun links back to the box.
C|Which word links back without repeating the noun? "The river rose. ___ caused chaos."|This|Because#Although#When|This refers to the whole event before it.
C|Which paragraph opener shows a move to a new place?|Back at the camp,|In other words,#As a result,#For this reason,|It tells the reader where we are now.
C|Which paragraph opener shows a last point?|Finally,|Firstly,#Next,#Meanwhile,|Finally signals the end.
C|What is the link? "We need clean water. Water keeps us alive."|repeating a key word|a question tag#the passive voice#a contraction|Water is repeated to join the ideas.
C|Choose the best link: Take a coat; ___ you will get cold.|otherwise|meanwhile#similarly#moreover|Otherwise means if you do not.
C|What does "there" refer to? "We visited York. The walls there are old."|York|the walls#we#the visit|There links back to the place.
F|Using "then" at the start of every sentence is the best way to link ideas.|false|Varying the links makes writing clearer.
C|Which words are left out? "Jo can juggle and Ben can too."|juggle|Jo#and#can|Leaving out a repeated word is called ellipsis.
C|Which pair of openers sets out two sides of an argument?|On one hand / On the other hand|First of all / For instance#As a result / Therefore#Later / Soon after|They balance two views.
C|Choose the best link: Bees make honey. ___, they help plants to grow.|In addition|Instead#Even so#Otherwise|It adds a second fact about bees.
` },
];
