// The statutory spelling word lists from the National Curriculum (English Appendix 1), which are
// set for two years together. Each line is: word|a sentence using the word once.
// The sentence is shown with a gap and read aloud, so the child knows which word is meant.
// Where the official list gives variants such as accident(ally), one form is used.
// Words written as pairs, such as busy/business, are two separate words here.
import { Y2_WORDS } from './spelling-y2.js'; // the Year 2 and Year 3 words are in their own files
import { Y3_WORDS } from './spelling-y3.js';

const Y34 = `
accidentally|I accidentally knocked over my drink.
actually|The puppy is actually very gentle.
address|Write your address on the front of the envelope.
answer|Do you know the answer to this question?
appear|Stars appear in the sky at night.
arrive|The train will arrive at ten o'clock.
believe|I believe you are telling the truth.
bicycle|She rode her bicycle to the park.
breath|Take a deep breath before you dive.
breathe|Fish use gills to breathe under water.
build|We will build a den in the garden.
busy|The shops were very busy on Saturday.
business|My aunt runs her own business.
calendar|Mark the date on the calendar.
caught|He caught the ball with one hand.
centre|The fountain is in the centre of the square.
century|A century is one hundred years.
certain|I am certain that I locked the door.
circle|We sat in a circle on the carpet.
complete|Did you complete your homework?
consider|Please consider what I have said.
continue|After lunch we will continue the story.
decide|I cannot decide which book to read.
describe|Can you describe the man you saw?
different|Each snowflake has a different shape.
difficult|The puzzle was too difficult for the baby.
disappear|The rabbit will disappear into the hat.
early|We got up early to see the sunrise.
earth|The Earth travels around the Sun.
eight|A spider has eight legs.
eighth|August is the eighth month of the year.
enough|Have we got enough chairs for everyone?
exercise|Running is good exercise.
experience|Flying in a plane was a new experience.
experiment|Our science experiment made lots of bubbles.
extreme|Penguins can live in extreme cold.
famous|The singer is famous all over the world.
favourite|Strawberry is my favourite flavour.
February|The month after January is February.
forward|Take one step forward.
fruit|An apple is a type of fruit.
grammar|We learnt about verbs in our grammar lesson.
group|Work in a group of four.
guard|A guard stood by the castle gate.
guide|The guide showed us around the museum.
heard|I heard an owl hooting last night.
heart|Your heart pumps blood around your body.
height|The nurse measured my height.
history|We study the Romans in history.
imagine|Imagine you could fly like a bird.
increase|The price will increase next week.
important|It is important to wash your hands.
interest|She has a great interest in space.
island|We took a boat to the island.
knowledge|His knowledge of sharks is amazing.
learn|I want to learn to play the drums.
length|Measure the length of the table.
library|You can borrow books from the library.
material|Wool is a warm material.
medicine|The doctor gave me some medicine.
mention|Did she mention the party to you?
minute|The egg will be ready in one minute.
natural|Honey is a natural food.
naughty|The naughty puppy chewed my slipper.
notice|Did you notice the new sign?
occasionally|We occasionally have pancakes for tea.
often|We often walk to school.
opposite|Hot is the opposite of cold.
ordinary|It looked like an ordinary box.
particular|Are you looking for a particular colour?
peculiar|There was a peculiar smell in the shed.
perhaps|Perhaps it will snow tomorrow.
popular|Football is a popular sport.
position|The clock was moved to a new position.
possession|The old watch was his most treasured possession.
possible|Is it possible to see the sea from here?
potatoes|We had sausages and mashed potatoes.
pressure|Check the air pressure in the tyres.
probably|It will probably rain later.
promise|I promise to look after your hamster.
purpose|What is the purpose of this button?
quarter|He ate a quarter of the pizza.
question|Put your hand up to ask a question.
recent|This is a recent photo of my cousin.
regular|Our cat has regular check-ups at the vet.
reign|The queen had a long reign.
remember|Remember to bring your kit.
sentence|Start each sentence with a capital letter.
separate|Keep the paints in separate pots.
special|Today is a very special day.
straight|Draw a straight line with a ruler.
strange|I had a strange dream.
strength|Lifting the rock took all my strength.
suppose|I suppose we could play inside.
surprise|The party was a complete surprise.
therefore|It was raining, therefore we stayed in.
though|She went out, even though it was cold.
although|He was tired, although he had slept well.
thought|I thought the film was funny.
through|The train went through a long tunnel.
various|The shop sells various kinds of bread.
weight|The baker checked the weight of the flour.
woman|The woman waved from the window.
women|Three women were running in the race.
`;

const Y56 = `
accommodate|The hotel can accommodate fifty guests.
accompany|An adult must accompany young swimmers.
according|According to the map, we turn left here.
achieve|You can achieve a lot with practice.
aggressive|The swan became aggressive near its nest.
amateur|He is an amateur photographer, not a paid one.
ancient|We visited an ancient stone circle.
apparent|It was apparent that she was upset.
appreciate|I really appreciate your help.
attached|A label was attached to the suitcase.
available|There are no seats available.
average|The average temperature was ten degrees.
awkward|The large box was awkward to carry.
bargain|These boots were a real bargain.
bruise|The fall left a bruise on my knee.
category|Which category does this book belong in?
cemetery|The old cemetery is beside the church.
committee|The committee meets every month.
communicate|Dolphins communicate with clicks and whistles.
community|The whole community helped to clean the park.
competition|I won first prize in the art competition.
conscience|Her conscience told her to own up.
conscious|The patient was conscious after the fall.
controversy|The new rule caused a lot of controversy.
convenience|For your convenience, the shop opens late.
correspond|The numbers correspond to the places on the map.
criticise|It is unkind to criticise someone's drawing.
curiosity|Out of curiosity, I opened the box.
definite|We need a definite answer by Friday.
desperate|The hikers were desperate for a drink.
determined|She was determined to finish the race.
develop|Tadpoles develop into frogs.
dictionary|Look up the word in a dictionary.
disastrous|The picnic was disastrous because of the storm.
embarrass|Please do not embarrass me in front of my friends.
environment|Recycling helps to protect the environment.
equipment|The climbing equipment was checked carefully.
especially|I love animals, especially otters.
exaggerate|Fishermen often exaggerate the size of their catch.
excellent|You have done an excellent job.
existence|Scientists proved the existence of the planet.
explanation|He gave a clear explanation of the rules.
familiar|That tune sounds familiar.
foreign|Can you speak a foreign language?
forty|My uncle will be forty next week.
frequently|Buses run frequently along this road.
government|The government makes the laws of the country.
guarantee|The kettle comes with a one year guarantee.
harass|Do not harass the ducks while they are resting.
hindrance|The heavy bag was more of a hindrance than a help.
identity|The identity of the winner is a secret.
immediately|Come here immediately!
individual|Each individual biscuit was wrapped.
interfere|Try not to interfere with their game.
interrupt|It is rude to interrupt someone who is speaking.
language|Sign language uses the hands.
leisure|The leisure centre has a new pool.
lightning|A flash of lightning lit up the sky.
marvellous|We had a marvellous time at the fair.
mischievous|The mischievous kitten hid my socks.
muscle|I pulled a muscle in my leg.
necessary|Water is necessary for plants to grow.
neighbour|Our neighbour looks after the dog.
nuisance|The buzzing fly was a nuisance.
occupy|Puzzles will occupy the children for hours.
occur|Earthquakes occur when rocks suddenly move.
opportunity|This is a great opportunity to try something new.
parliament|The Prime Minister spoke in Parliament.
persuade|Can you persuade them to join us?
physical|Dancing is a form of physical activity.
prejudice|Judging people before you know them is prejudice.
privilege|It was a privilege to meet the author.
profession|Teaching is a rewarding profession.
programme|My favourite television programme starts at six.
pronunciation|Listen carefully to the pronunciation of the word.
queue|We joined the queue for ice cream.
recognise|I did not recognise him in his costume.
recommend|Can you recommend a good book?
relevant|Only include facts that are relevant to the topic.
restaurant|We ate at an Italian restaurant.
rhyme|The words cat and hat rhyme.
rhythm|Clap along to the rhythm of the music.
sacrifice|He had to sacrifice his free time to practise.
secretary|The school secretary answered the phone.
shoulder|The parrot sat on her shoulder.
signature|The letter needs your signature.
sincerely|I sincerely hope you feel better soon.
soldier|The soldier marched in the parade.
stomach|My stomach rumbled before lunch.
sufficient|One bottle of water will be sufficient.
suggest|I suggest we take the shorter path.
symbol|A dove is a symbol of peace.
system|The solar system has eight planets.
temperature|The nurse took my temperature.
thorough|Give your teeth a thorough clean.
twelfth|December is the twelfth month.
variety|The garden has a wide variety of flowers.
vegetable|A carrot is a vegetable.
vehicle|A lorry is a large vehicle.
yacht|The yacht sailed into the harbour.
`;

function parse(key, block) {
  return block.trim().split('\n').map((line) => {
    const [word, sentence] = line.split('|');
    return { word, sentence, list: key };
  });
}

export const SPELLING_LISTS = [
  { key: 'y2', name: 'Year 2 words', words: parse('y2', Y2_WORDS) },
  { key: 'y3', name: 'Year 3 words', words: parse('y3', Y3_WORDS) },
  { key: 'y34', name: 'Years 3 and 4 words', words: parse('y34', Y34) },
  { key: 'y56', name: 'Years 5 and 6 words', words: parse('y56', Y56) },
];

export const defaultList = (yearGroup) => (yearGroup >= 5 ? 'y56' : { 2: 'y2', 3: 'y3' }[Number(yearGroup)] || 'y34');
export const findList = (key) => SPELLING_LISTS.find((l) => l.key === key) || findList('y34');
export const wordTopicId = (word) => `english.spelling.word.${word.toLowerCase()}`;

// The sentence with the word replaced by a gap.
export function gapSentence({ word, sentence }) {
  return sentence.replace(new RegExp(`\\b${word}\\b`, 'i'), '_____');
}

// One spelling question for the engine. mode: 'practice' (look, cover, write), 'test' or 'tricky'
// (hear it and write it from memory).
export function spellingQuestion(w, mode) {
  const base = {
    id: `english.spelling.${mode}.${w.word.toLowerCase()}`,
    topicId: wordTopicId(w.word),
    type: 'spell',
    prompt: gapSentence(w),
    say: `${w.word}. ${w.sentence} The word is ${w.word}.`,
    answer: w.word,
    kind: mode === 'practice' ? 'copy' : 'recall',
    level: 1,
  };
  if (mode === 'practice') return { ...base, look: w.word, lookSentence: w.sentence };
  return {
    ...base,
    alwaysSay: true,
    hint: `Listen again. The word has ${w.word.length} letters and starts with "${w.word[0]}".`,
    explanation: 'Look carefully at each part of the word, then try it again next time.',
  };
}
