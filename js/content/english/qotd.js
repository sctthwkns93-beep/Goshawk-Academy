// English question of the day: one question a day for the whole family (each child answers it
// once), on the English board in the English room. Picked by the date, so every device shows the same
// question on the same day. Pitched around Year 4: spelling, grammar, punctuation and vocabulary.
// Stable ids for recorded audio later. UK spelling, no em dashes.
// To add questions, add to the end of the list (never reorder: the day picks by position).

export const QOTD = [
  ['english.qotd.001', 'Which word is spelt correctly?', ['beleive', 'believe', 'beleeve', 'belive'], 'believe', 'Believe has ie in the middle: be, lie, ve.'],
  ['english.qotd.002', 'Which word is a noun?', ['quickly', 'happy', 'castle', 'jumped'], 'castle', 'A noun names a thing, a person or a place. A castle is a thing you can see.'],
  ['english.qotd.003', 'Which word is the verb in "The dog barked loudly."?', ['The', 'dog', 'barked', 'loudly'], 'barked', 'A verb is a doing word. Barked is what the dog did.'],
  ['english.qotd.004', 'Which word is the adjective in "The tiny mouse ran away."?', ['tiny', 'mouse', 'ran', 'away'], 'tiny', 'An adjective describes a noun. Tiny describes the mouse.'],
  ['english.qotd.005', 'Which word is the opposite of "ancient"?', ['old', 'modern', 'huge', 'broken'], 'modern', 'Ancient means very old, so its opposite is modern, which means new and up to date.'],
  ['english.qotd.006', 'Which word means the same as "enormous"?', ['tiny', 'huge', 'quiet', 'quick'], 'huge', 'Enormous and huge both mean very big. Words that mean the same are synonyms.'],
  ['english.qotd.007', 'Which sentence is punctuated correctly?', ['where is my coat?', 'Where is my coat?', 'Where is my coat.', 'where is my coat.'], 'Where is my coat?', 'A sentence starts with a capital letter, and a question ends with a question mark.'],
  ['english.qotd.008', 'What is the plural of "child"?', ['childs', 'children', 'childes', 'childrens'], 'children', 'Child has an unusual plural: one child, two children.'],
  ['english.qotd.009', 'What is the plural of "baby"?', ['babys', 'babies', 'babyes', 'baby\'s'], 'babies', 'When a word ends in a consonant then y, change the y to i and add es: baby, babies.'],
  ['english.qotd.010', 'Which is the short form of "do not"?', ['dont', 'do\'nt', 'don\'t', 'dont\''], 'don\'t', 'The apostrophe goes where the missing letter was. The o of not is missing: don\'t.'],
  ['english.qotd.011', 'Which word has a prefix that means "not"?', ['unhappy', 'happily', 'happiness', 'happier'], 'unhappy', 'The prefix un means not, so unhappy means not happy.'],
  ['english.qotd.012', 'Which word is spelt correctly?', ['necesary', 'neccessary', 'necessary', 'neccesary'], 'necessary', 'Necessary has one c and two s. A trick: one collar, two sleeves.'],
  ['english.qotd.013', 'In "the children\'s coats", what does the apostrophe show?', ['a missing letter', 'that the coats belong to the children', 'that there are lots of coats', 'that it is a question'], 'that the coats belong to the children', 'This apostrophe shows belonging (possession). The coats belong to the children.'],
  ['english.qotd.014', 'Which word fits? "They ___ playing football."', ['was', 'were', 'is', 'be'], 'were', 'They goes with were in Standard English: they were, not they was.'],
  ['english.qotd.015', 'Which word fits best? "I wanted to play outside, ___ it was raining."', ['but', 'because', 'so', 'or'], 'but', 'But joins two ideas that do not match: you wanted to play, but the rain got in the way.'],
  ['english.qotd.016', 'Which word sounds the same as "there"?', ['their', 'three', 'where', 'then'], 'their', 'There and their sound the same but mean different things. They are homophones.'],
  ['english.qotd.017', 'Which word is the adverb in "The old man walked slowly."?', ['old', 'man', 'walked', 'slowly'], 'slowly', 'An adverb tells you more about a verb. Slowly tells you how he walked.'],
  ['english.qotd.018', 'Which word is the pronoun in "Sam gave the ball to her."?', ['Sam', 'gave', 'ball', 'her'], 'her', 'A pronoun takes the place of a noun. Her stands for the girl\'s name.'],
  ['english.qotd.019', 'Which word means the same as "begin"?', ['finish', 'start', 'stop', 'pause'], 'start', 'Begin and start mean the same thing. They are synonyms.'],
  ['english.qotd.020', 'Which sentence uses inverted commas correctly?', ['"Come here, said Mum."', '"Come here," said Mum.', 'Come here, "said Mum."', '"Come here" said Mum'], '"Come here," said Mum.', 'Only the spoken words go inside the inverted commas, with a comma before the closing ones.'],
  ['english.qotd.021', 'Which word is spelt correctly?', ['February', 'Febuary', 'Feburary', 'Februry'], 'February', 'February has a hidden r after the b: Feb, ru, ary.'],
  ['english.qotd.022', 'What is the root word of "unhelpful"?', ['un', 'help', 'ful', 'pful'], 'help', 'The root word is the main part. Un is a prefix and ful is a suffix, leaving help.'],
  ['english.qotd.023', 'Which of these is a question?', ['Shut the door.', 'What a lovely day!', 'Can you help me?', 'I like apples.'], 'Can you help me?', 'A question asks something and ends with a question mark.'],
  ['english.qotd.024', 'Which word is the determiner in "An owl hooted loudly."?', ['An', 'owl', 'hooted', 'loudly'], 'An', 'A determiner comes before a noun. A, an and the are determiners.'],
  ['english.qotd.025', 'Which word is the opposite of "generous"?', ['kind', 'selfish', 'friendly', 'cheerful'], 'selfish', 'A generous person shares. A selfish person keeps things for themselves.'],
  ['english.qotd.026', 'Which suffix turns "hope" into a word meaning "full of hope"?', ['less', 'ful', 'ness', 'ly'], 'ful', 'Hope plus ful makes hopeful, which means full of hope.'],
  ['english.qotd.027', 'Which of these should always start with a capital letter?', ['dog', 'london', 'city', 'river'], 'london', 'London is the name of a place, so it is a proper noun and needs a capital letter.'],
  ['english.qotd.028', 'Which sentence starts with a fronted adverbial?', ['The cat slept all day.', 'Later that night, the owl hooted.', 'I like pizza.', 'Tom ran fast.'], 'Later that night, the owl hooted.', 'A fronted adverbial comes at the start and tells you when, where or how. It is followed by a comma.'],
  ['english.qotd.029', 'What does "furious" mean?', ['calm', 'very angry', 'sleepy', 'scared'], 'very angry', 'Furious means very, very angry.'],
  ['english.qotd.030', 'What is the plural of "mouse"?', ['mouses', 'mice', 'mices', 'meese'], 'mice', 'Mouse has an unusual plural: one mouse, two mice.'],
  ['english.qotd.031', 'Which word is spelt correctly?', ['separate', 'seperate', 'separete', 'seprate'], 'separate', 'There is a rat in separate: sep, a, rat, e.'],
  ['english.qotd.032', 'What is the past tense of "catch"?', ['catched', 'caught', 'catching', 'cought'], 'caught', 'Catch is an irregular verb. Today I catch, yesterday I caught.'],
  ['english.qotd.033', 'Which punctuation mark ends an exclamation?', ['full stop', 'question mark', 'exclamation mark', 'comma'], 'exclamation mark', 'An exclamation shows strong feeling and ends with an exclamation mark, like "What a surprise!"'],
  ['english.qotd.034', 'Which word means the same as "shout"?', ['whisper', 'yell', 'mumble', 'hum'], 'yell', 'Shout and yell both mean to speak very loudly.'],
  ['english.qotd.035', 'Which sentence uses the apostrophe correctly?', ['The dogs bone is big.', 'The dog\'s bone is big.', 'The dog,s bone is big.', 'The do\'gs bone is big.'], 'The dog\'s bone is big.', 'The bone belongs to one dog, so the apostrophe goes after dog, then s.'],
].map(([id, prompt, options, answer, why]) => ({ id, prompt, options, answer, why }));

// Day number from the calendar date (the same everywhere on that date).
function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// Today's question, with the options turned round by the day so the answer moves about.
export function questionForDay(date = new Date()) {
  const n = dayNumber(date);
  const q = QOTD[n % QOTD.length];
  const turn = n % q.options.length;
  return { ...q, options: [...q.options.slice(turn), ...q.options.slice(0, turn)] };
}
