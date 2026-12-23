// Year 6 punctuation and vocabulary questions. Same line format as bank-y4-grammar.js.
// Dashes in questions are the short UK school dash, with a space either side.
// Not used by the app yet: Year 6 English is switched on in topics.js once all its banks are written.

export const Y6_PUNCTUATION = [
  { key: 'semicolons', name: 'Semi-colons',
    hint: "A semi-colon joins two closely linked sentences. Each side must make sense on its own.",
    data: `
G|Tap where the semi-colon goes.|It was getting late^ we packed up our things.|Both halves are full sentences.
G|Tap where the semi-colon goes.|Raj loves football^ his sister prefers tennis.|It joins two linked ideas.
C|Which sentence uses a semi-colon correctly?|The sun set; the stars came out.|The sun; set the stars came out.#The sun set the; stars came out.#The sun set the stars; came out.|Each side is a full sentence.
F|A semi-colon can join two sentences that are closely linked.|true|That is its main job.
G|Tap where the semi-colon goes.|The door was locked^ nobody could get in.|The second half follows from the first.
C|Which mark could go here? "I was hungry ___ lunch was hours away."|a semi-colon|an apostrophe#a hyphen#a question mark|It joins two full sentences.
F|The words on each side of a semi-colon should make sense on their own.|true|Each side is a main clause.
C|Which sentence is correct?|Some like it hot; others like it cold.|Some like it hot, others like it cold.#Some like it; hot others like it cold.#Some like it hot others; like it cold.|A comma alone cannot join two sentences.
G|Tap where the semi-colon goes.|The match was cancelled^ the pitch was flooded.|The semi-colon goes between the two sentences.
C|Which word can a semi-colon often replace?|and|the#of#very|It joins ideas as "and" can.
F|A capital letter always follows a semi-colon.|false|The next word only has a capital if it is a name or "I".
C|Which sentence uses the semi-colon wrongly?|Because it rained; we stayed in.|It rained; we stayed in.#I ran; Tom walked.#The bell rang; class began.|"Because it rained" is not a full sentence.
G|Tap where the semi-colon goes.|My brother is tall^ however, I am taller.|It comes before "however".
C|Which pair can be joined with a semi-colon?|The wind howled. The windows rattled.|The wind howled. In the night.#Running fast. He won.#A big dog. It barked.|Both parts are full, linked sentences.
C|Where can semi-colons help in a list?|between long items that contain commas|after every single word#before the first item only#instead of full stops|They keep long items apart.
C|Which list is punctuated correctly?|We visited York, England; Cardiff, Wales; and Perth, Scotland.|We visited York; England, Cardiff; Wales, and Perth; Scotland.#We visited York England, Cardiff Wales; and Perth, Scotland.#We visited; York, England, Cardiff, Wales and Perth, Scotland.|Semi-colons separate items that already have commas.
G|Tap where the semi-colon goes.|Leo wanted to swim^ the pool was closed.|Two linked but separate sentences.
C|Which sentence is correct?|I can't go out; I have homework.|I can't go; out I have homework.#I can't; go out I have homework.#I can't go out I; have homework.|The second part explains the first.
F|A semi-colon is used to show that something belongs to someone.|false|An apostrophe does that.
C|Which is a better choice than a comma here? "The cake was gone, the plate was empty."|a semi-colon|no punctuation#an apostrophe#a hyphen|A comma on its own is too weak to join sentences.
` },

  { key: 'colons', name: 'Colons, lists and bullet points',
    hint: "A colon introduces a list or an explanation. A full sentence comes before it.",
    data: `
G|Tap where the colon goes.|You will need three things^ a pen, a ruler and a rubber.|The colon introduces the list.
C|Which mark introduces a list?|a colon|an apostrophe#a hyphen#a question mark|A colon comes before the list.
C|Which sentence uses a colon correctly?|I packed these: socks, shoes and a hat.|I packed: these socks, shoes and a hat.#I: packed these socks, shoes and a hat.#I packed these socks: shoes: and a hat.|A full sentence comes before the colon.
F|The words before a colon should make a full sentence.|true|The colon then adds the list or detail.
G|Tap where the colon goes.|There was one problem^ we had no map.|The colon introduces the explanation.
C|What is this mark called? :|colon|semi-colon#comma#apostrophe|Two dots, one above the other.
G|Tap where the colon goes.|The farm has many animals^ pigs, hens and goats.|It comes before the list.
F|A colon can introduce an explanation as well as a list.|true|For example: I was late: the bus broke down.
C|Which sentence is correct?|Bring the following: a towel and a drink.|Bring: the following a towel and a drink.#Bring the: following a towel and a drink.#Bring the following a towel: and a drink.|The colon comes after "the following".
C|Which needs a colon?|She had one wish to fly.|She wished to fly.#Her wish came true.#She flew home.|A colon after "wish" introduces it.
C|What should every bullet point in one list do?|follow the same pattern|be a different colour#end with a question mark#be exactly four words|Matching points are easier to read.
C|What comes just before a bullet point list?|a colon|an apostrophe#a hyphen#a question mark|The colon introduces the list.
F|If bullet points are single words, each one needs a full stop.|false|Short items usually have no full stops.
G|Tap where the colon goes.|The sign gave a warning^ deep water.|The warning follows the colon.
C|Which bullet points match best after "To stay safe:"?|Wear a helmet / Check your brakes|Wear a helmet / Brakes#Helmets / You should check brakes#Wearing helmets / Check your brakes|Both begin with a verb giving an order.
C|Which sentence uses a colon wrongly?|My favourite food is: pizza.|I have one favourite: pizza.#Here is the plan: we leave at noon.#Buy these: milk and eggs.|There is no need for a colon after "is".
G|Tap where the colon goes.|I know your secret^ you still sleep with a teddy.|The secret follows the colon.
C|What separates the items in a simple list after a colon?|commas|full stops#apostrophes#hyphens|Commas separate short items.
C|In a list of long items that contain commas, what goes between them?|semi-colons|colons#apostrophes#hyphens|Semi-colons keep the items clear.
F|A colon and a semi-colon do the same job.|false|A colon introduces; a semi-colon joins or separates.
` },

  { key: 'dashes', name: 'Dashes and ellipsis',
    hint: "A dash adds a break or extra detail, often in informal writing. An ellipsis (...) shows words are missing or builds suspense.",
    data: `
C|What is an ellipsis?|three dots|two dashes#a comma and a dot#a single dot|It looks like this: ...
F|An ellipsis can build suspense in a story.|true|It makes the reader wait.
C|Which sentence builds suspense?|The door began to open...|The door is brown.#The door opened, and we went in.#Shut the door!|The three dots leave us waiting.
G|Tap where the dash goes.|I opened the box^ it was empty!|The dash comes before the surprise.
C|Which sentence uses a dash correctly?|We won the cup – at last!|We – won the cup at last!#We won – the cup at last!#We won the – cup at last!|The dash sets off the final words.
F|A dash is more common in informal writing than a colon is.|true|Dashes feel chatty.
C|What can a pair of dashes do?|add extra information in the middle|end a question#show ownership#join two letters|They work like brackets.
C|Which sentence is correct?|My dog – a tiny pug – barked all night.|My dog – a tiny pug barked – all night.#My – dog a tiny pug – barked all night.#My dog a – tiny pug barked – all night.|The dashes go round the extra detail.
C|What does the ellipsis show? "To be honest... I forgot."|a pause|a question#a list#ownership|The speaker hesitates.
C|What could replace the dashes? "Sam – my cousin – is ten."|brackets|apostrophes#hyphens#question marks|Brackets also hold extra information.
G|Tap where the dash goes.|There is only one rule here^ no running.|The dash leads to the explanation.
F|An ellipsis can show that some words have been left out of a quotation.|true|It marks the gap.
C|How many dots are in an ellipsis?|three|two#four#five|Always three.
C|Which sentence shows someone trailing off?|I suppose I could, but...|I suppose I could.#Could I? Yes!#I could, and I did.|The dots show the sentence fades away.
G|Tap where the dash goes.|He ran and ran^ then he stopped dead.|The dash creates a sharp break.
C|Which is best in a formal letter in place of a dash before a list?|a colon|an ellipsis#an exclamation mark#a hyphen|A colon is the formal choice.
F|A dash and a hyphen are the same thing.|false|A hyphen joins words; a dash is longer and separates them.
C|Which mark is a dash?|–|-#_#~|A dash is longer than a hyphen.
C|Which sentence uses dashes for extra information?|The film – which I loved – was long.|The film was long – was it?#I – loved – the film was long.#The – film which I loved was – long.|Take out the middle and it still makes sense.
C|Why might a writer use an ellipsis at the end of a chapter?|to make the reader want more|to show a list is complete#to show shouting#to show ownership|It leaves things unfinished.
` },

  { key: 'hyphens', name: 'Hyphens',
    hint: "A hyphen joins words to make one idea, as in man-eating shark. It can change the meaning.",
    data: `
C|Which is a hyphen?|-|:#;#...|A hyphen is a short line joining words.
C|Which is correct?|a well-known author|a well known-author#a-well known author#a well know-n author|The hyphen joins "well" and "known".
C|What does "a man-eating shark" mean?|a shark that eats people|a man who is eating shark#a shark eating with a man#a man who looks like a shark|The hyphen joins man and eating.
C|What does "a man eating shark" (no hyphen) mean?|a man who is eating shark|a shark that eats people#a shark eating a fish#a man running from a shark|Without the hyphen, the man does the eating.
F|A hyphen can change the meaning of a phrase.|true|It shows which words belong together.
C|Which is correct?|a ten-year-old girl|a ten year-old girl#a ten-year old girl#a-ten year old girl|All three words describe the girl.
W|Tap the hyphenated word.|Dad bought a *sugar-free* drink.|Sugar-free is one idea.
C|Which needs a hyphen?|a bad tempered troll|a very bad troll#a troll in a temper#the troll was bad|Bad-tempered describes the troll.
C|Which is correct?|I will re-enter the room.|I will reen-ter the room.#I will ree-nter the room.#I will r-eenter the room.|The hyphen keeps the two e's apart.
C|What does "re-cover the chair" mean?|put a new cover on it|get better after being ill#find the lost chair#sit in it again|Recover without a hyphen means to get better.
F|"Twenty-one" is written with a hyphen.|true|Numbers from twenty-one to ninety-nine have hyphens.
W|Tap the hyphenated word.|We saw a *bright-eyed* fox.|Bright-eyed describes the fox.
C|Which means fifty sheep that are small?|fifty little sheep|fifty-little sheep#fifty little-sheep#fifty-little-sheep|No hyphen is needed.
C|Which means a shop that sells old books?|an old-book shop|an old book-shop#an old book shop#an-old book shop|The hyphen joins old to book.
C|Which is correct?|She is a part-time nurse.|She is a part time-nurse.#She is a-part time nurse.#She is a par-t time nurse.|Part-time describes the nurse.
C|Which word needs a hyphen?|coowner|player#table#garden|Co-owner keeps the two o's apart.
F|Hyphens always have a space either side.|false|A hyphen joins words with no spaces.
W|Tap the hyphenated word.|The *mouth-watering* smell reached us.|Mouth-watering is one idea.
C|Which means the sister of one of your grandparents?|my great-aunt|my great aunt#my great, aunt#my great; aunt|Without the hyphen it means an aunt who is splendid.
C|Which is punctuated correctly?|a little-used path|a little used-path#a-little used path#a little use-d path|The path is used very little.
` },
];

export const Y6_VOCABULARY = [
  { key: 'shades', name: 'Shades of meaning',
    hint: "A synonym means nearly the same and an antonym means the opposite. Some words are stronger than others.",
    data: `
C|Which is a synonym for "enormous"?|gigantic|tiny#narrow#quiet|Both mean very big.
C|Which is an antonym of "generous"?|mean|kind#giving#gentle|A mean person does not like to share.
C|Which is the strongest word?|furious|annoyed#cross#irritated|Furious means extremely angry.
C|Which is a synonym for "rapid"?|swift|slow#late#heavy|Both mean fast.
C|Which is an antonym of "ancient"?|modern|old#antique#aged|Modern means new or recent.
C|Which is the weakest word?|warm|boiling#scorching#blazing|Warm is only a little hot.
F|"Reluctant" and "eager" are opposites.|true|Reluctant means unwilling.
C|Which is a synonym for "weary"?|exhausted|lively#alert#fresh|Both mean very tired.
C|Which is an antonym of "scarce"?|plentiful|rare#few#limited|Scarce means hard to find.
C|Which word suggests walking proudly?|strutted|crept#trudged#limped|Strutting shows pride.
C|Which word suggests walking when very tired?|trudged|skipped#marched#dashed|Trudge means to walk heavily.
C|Which is a synonym for "cautious"?|wary|reckless#bold#rash|Both mean careful.
C|Which is an antonym of "expand"?|shrink|grow#stretch#swell|Expand means to get bigger.
C|Choose the best word: The ___ smell made us hold our noses.|foul|fragrant#pleasant#faint|Foul means very nasty.
C|Which is a synonym for "peculiar"?|odd|usual#plain#common|Both mean strange.
C|Which word is closest to "content"?|satisfied|ecstatic#miserable#furious|Content means quietly happy.
C|Which is an antonym of "transparent"?|opaque|clear#glassy#thin|You cannot see through something opaque.
F|"Scorching" and "freezing" are synonyms.|false|They are opposites.
C|Which puts these in order from smallest to biggest?|small, large, immense|immense, large, small#large, small, immense#small, immense, large|Immense is the biggest.
C|Which is a synonym for "abandon"?|desert|rescue#keep#join|To desert is to leave behind.
` },

  { key: 'roots', name: 'Word roots, prefixes and suffixes',
    hint: "Many words share a root. A prefix goes at the start and a suffix at the end.",
    data: `
C|What does the prefix "sub" mean, as in submarine?|under|over#again#against|A submarine goes under the sea.
C|What does the prefix "inter" mean, as in international?|between|under#before#not|International means between nations.
C|What does the prefix "anti" mean, as in antiseptic?|against|with#after#twice|Anti means against.
C|What does the prefix "auto" mean, as in autograph?|self|water#far#life|An autograph is your own writing.
C|What does the root "aqua" mean?|water|air#earth#fire|As in aquarium.
C|What does the root "tele" mean?|far|near#small#loud|A telescope sees far.
C|Which prefix makes "possible" mean the opposite?|im|un#dis#mis|Impossible.
C|Which prefix makes "legal" mean the opposite?|il|un#in#im|Illegal.
C|What does the root "port" mean, as in transport?|carry|see#write#hear|Portable means able to be carried.
C|What does the root "aud" mean, as in audible?|hear|see#touch#speak|An audience listens.
C|What does "bi" mean, as in bicycle?|two|one#three#many|A bicycle has two wheels.
F|"Cent" in "century" means one hundred.|true|A century is 100 years.
C|Which suffix turns "hope" into a word meaning "without hope"?|less|ful#ness#ly|Hopeless.
C|Which suffix turns "kind" into a noun?|ness|ly#er#est|Kindness is a noun.
C|Which suffix turns "simple" into a verb?|ify|ness#ly#ful|Simplify.
C|Which word means "to write over the top of"?|overwrite|underwrite#rewrite#prewrite|Over means on top.
C|What does the root "micro" mean?|very small|very big#very old#very far|A microscope shows tiny things.
C|Which word belongs to the family of "sign"?|signature|singer#single#sigh|A signature is your sign.
F|The prefix "super" means below.|false|Super means above or beyond.
C|Which word uses a root meaning "life"?|biology|geography#telephone#astronomy|Bio means life.
` },

  { key: 'confused', name: 'Homophones and confused words',
    hint: "Some words sound alike but are spelled differently. Check the meaning.",
    data: `
C|Choose the word: I need to ___ my spelling.|practise|practice#practiss#practize|Practise with s is the verb.
C|Choose the word: Football ___ is on Friday.|practice|practise#practis#practace|Practice with c is the noun.
C|Choose the word: Will you give me some ___?|advice|advise#advize#advisse|Advice with c is the noun.
C|Choose the word: I ___ you to wear a coat.|advise|advice#advace#advize|Advise with s is the verb.
C|Choose the word: The car was ___ by the gate.|stationary|stationery#stationry#stationarey|Stationary means not moving.
C|Choose the word: Pens and paper are ___.|stationery|stationary#stationry#stationairy|Stationery with e: e for envelope.
C|Choose the word: The ___ of the college spoke to us.|principal|principle#prinsipal#princapal|The principal is the person in charge.
C|Choose the word: Fairness is an important ___.|principle|principal#prinsiple#principel|A principle is a rule or belief.
C|Choose the word: We walked ___ the shop.|past|passed#pased#paste|Past tells us where.
C|Choose the word: She ___ the ball to me.|passed|past#pasted#paced|Passed is the past of pass.
C|Choose the word: Please shut your eyes and do not ___.|peek|peak#pique#peke|To peek is to look quickly.
C|Choose the word: The climbers reached the ___.|summit|submit#sumit#summet|The summit is the top.
C|Choose the word: Our old car is up for ___.|sale|sail#sael#sayl|A sale is when things are sold. A sail is on a boat.
C|Choose the word: The loud noise did not ___ her.|affect|effect#afect#efect|Affect is usually the verb.
C|Choose the word: The medicine had a good ___.|effect|affect#efect#afect|Effect is usually the noun.
C|Choose the word: Dogs are not ___ in here.|allowed|aloud#alowed#allouwed|Allowed means permitted.
F|"Weather" and "whether" sound the same but mean different things.|true|Weather is rain and sun; whether means if.
C|Choose the word: The king sat on his ___.|throne|thrown#throan#thron|A throne is a special chair.
C|Choose the word: He is the ___ to the fortune.|heir|air#hair#eir|An heir inherits.
C|Choose the word: The bride walked down the ___.|aisle|isle#ile#ayle|An isle is an island.
` },

  { key: 'figurative', name: 'Meaning in context and figurative language',
    hint: "Use the words around it. A simile uses like or as. A metaphor says something is something else.",
    data: `
C|Which is a simile?|as quiet as a mouse|the classroom was a zoo#the wind whispered#bang went the door|A simile uses as or like.
C|Which is a metaphor?|The classroom was a zoo.|The classroom was like a zoo.#The classroom was noisy.#We went to the zoo.|It says one thing is another.
C|Which is personification?|The wind whispered.|The wind was cold.#The wind was like ice.#It was windy.|Wind is given a human action.
C|What does "it's raining cats and dogs" mean?|it is raining very hard|animals are falling#pets are outside#it is only drizzling|It is an idiom.
F|A metaphor uses the words "like" or "as".|false|That is a simile.
C|What does "break the ice" mean?|help people start talking|smash a frozen pond#make a drink cold#tell someone off|It is an idiom.
C|"The soldiers were famished, having not eaten for days." What does famished mean?|very hungry|very tired#very cold#very brave|The clue is that they had not eaten.
C|"The path was treacherous with black ice." What does treacherous mean?|dangerous|pretty#short#dark|Ice makes a path unsafe.
C|"He was reluctant to jump, so he hung back." What does reluctant mean?|unwilling|excited#quick#proud|Hanging back shows he did not want to.
C|Which is alliteration?|seven silver swans|a very tall tree#the dog barked#as cold as ice|The words start with the same sound.
C|Which is onomatopoeia?|sizzle|cook#dinner#warm|The word sounds like the noise.
C|"Her smile was sunshine." What does this suggest?|it was warm and cheering|it was yellow#it burned#it was far away|The metaphor compares the feeling.
C|What does "under the weather" mean?|feeling unwell|standing in rain#feeling cheerful#being outside|It is an idiom.
C|"The ancient gate groaned." Which technique is this?|personification|simile#rhyme#a question|Groaning is a human sound.
C|"The meadow was teeming with insects." What does teeming mean?|full of|empty of#free from#near to|There were lots of insects.
C|Which phrase makes the night seem threatening?|Darkness swallowed the village.|It got dark.#Night came at six.#The sky was black.|Swallowed makes the dark sound hungry.
C|"He gave a curt reply and walked off." What does curt mean?|short and rude|long and kind#quiet and shy#funny|Walking off shows he was not friendly.
C|What does "spill the beans" mean?|give away a secret|drop your dinner#plant seeds#make a mess|It is an idiom.
F|"The stars danced" is an example of personification.|true|Stars are given a human action.
C|"The water was like glass." What does this tell us?|it was smooth and still|it was sharp#it was broken#it was boiling|The simile compares the flat surface.
` },
];
