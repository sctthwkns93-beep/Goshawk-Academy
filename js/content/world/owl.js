// What the teachers say: Professor Hoot (Maths), Dr Axel (Science) and Mr Inkwell (English).
// They greet the child by name for the time of day, then say one line. No line is repeated until
// all have been heard (js/data/said.js), and special days have their own lines (seasons.js).
// Facts, jokes and hints about the school only (Scott, 21 Dec 2026).
// Each line is [id, text] or [id, text, 'plaza'] for hints about the fishing and arcade games, left
// out when a parent has switched those off. Ids are stable, ready for a recorded voice later: add new
// lines at the end with a new number and never reuse one. UK spelling, no em dashes.
import { lineFor } from '../../data/said.js';

const GREET = {
  morning: ['world.owl.morning', 'Good morning'],
  afternoon: ['world.owl.afternoon', 'Good afternoon'],
  evening: ['world.owl.evening', 'Good evening'],
};

const HOOT = [
  ['world.owl.after.1', 'Welcome to Maths. The Maths board is ready for you.'],
  ['world.owl.after.2', 'Fancy some maths? Pick something on the board.'],
  ['world.owl.after.3', 'Lovely to see you. Try a game in the corner when you have done some practice.'],
  ['world.owl.after.4', 'Did you know a circle has more lines of symmetry than anyone could ever count?'],
  ['world.owl.after.5', 'Why was six afraid of seven? Because seven, eight, nine!'],
  ['world.owl.after.6', 'Why was the maths book sad? It had too many problems!'],
  ['world.owl.after.7', 'What do you call friends who love maths? Algebros!'],
  ['world.owl.after.8', 'The Romans had numerals for all sorts of numbers, but they had none for zero.'],
  ['world.owl.after.9', 'Here is a trick. 7 times 9 is 63, and 6 add 3 makes 9. Try it with the others, up to 10 times 9!'],
  ['world.owl.after.10', 'A shape with 20 sides is called an icosagon. Try saying that with a beak.'],
  ['world.owl.after.11', 'Multiply 111,111,111 by itself and you get 12,345,678,987,654,321. Beautiful!'],
  ['world.owl.after.12', 'An owl can turn its head 270 degrees. That is three right angles!'],
  ['world.owl.after.13', "What is a moth's favourite subject? Mothematics!"],
  ['world.owl.after.14', 'Bees build honeycomb out of hexagons, because hexagons fit together with no gaps.'],
  ['world.owl.after.15', 'There are 86,400 seconds in a day. I counted them once. It took all day.'],
  ['world.owl.after.16', 'Forty is the only number with its letters in alphabetical order. Check it!'],
  ['world.owl.after.17', 'Why did the two fours skip lunch? They already eight!'],
  ['world.owl.after.18', 'The equals sign was invented by a Welshman called Robert Recorde, in 1557.'],
  ['world.owl.after.19', 'What did the triangle say to the circle? You are pointless!'],
  ['world.owl.after.20', 'Shuffle a pack of cards really well and that order has almost certainly never been seen before.'],
  ['world.owl.after.21', 'The machine on the left of the games corner is the Times tables racer. Can you top the leaderboard?', 'plaza'],
  ['world.owl.after.22', 'A cheese string is hidden somewhere in the school every day. I have not eaten it. Honest.'],
  ['world.owl.after.23', 'Have you read the notice board in the hall? It has new jobs on it every day.'],
  ['world.owl.after.24', 'Master a whole area of Maths and a certificate goes up on the board on the back wall.'],
  ['world.owl.after.25', 'If you do not pass a lesson, your next try starts with the questions you missed. Sneaky, but it works.'],
];

const AXEL = [
  ['world.axel.after.1', 'Welcome to my laboratory! The Science board is ready when you are.'],
  ['world.axel.after.2', 'Tap the experiments around the lab to see what they do.'],
  ['world.axel.after.3', 'Did you know axolotls can grow back a lost leg? Science is amazing!'],
  ['world.axel.after.4', 'Honey in a sealed jar can last for years and years without going off.'],
  ['world.axel.after.5', 'On Venus, one day lasts longer than one whole year. Imagine the bedtime!'],
  ['world.axel.after.6', 'Sound travels about four times faster in water than in air.'],
  ['world.axel.after.7', 'Why can you never trust an atom? They make up everything!'],
  ['world.axel.after.8', 'What did one volcano say to the other? I lava you!'],
  ['world.axel.after.9', 'A grown up has about 206 bones. Babies have even more, and some join together as they grow.'],
  ['world.axel.after.10', 'To a scientist, a banana is a berry but a strawberry is not. Bananas, isn\'t it?'],
  ['world.axel.after.11', 'How does the Moon cut its hair? Eclipse it!'],
  ['world.axel.after.12', 'Light from the Sun takes about eight minutes to reach us.'],
  ['world.axel.after.13', 'Sharks have been around for longer than trees!'],
  ['world.axel.after.14', 'What do you call a dinosaur that is fast asleep? A dino-snore!'],
  ['world.axel.after.15', 'A bolt of lightning is hotter than the surface of the Sun.'],
  ['world.axel.after.16', 'Axolotls keep their feathery gills for their whole lives. I think mine are very stylish.'],
  ['world.axel.after.17', 'Why did the germ cross the microscope? To get to the other slide!'],
  ['world.axel.after.18', 'Ice, water and steam are all the same stuff. Water is a brilliant shape shifter.'],
  ['world.axel.after.19', 'As far as we know, the blue whale is the biggest animal that has ever lived.'],
  ['world.axel.after.20', 'What did one magnet say to the other? I find you very attractive!'],
  ['world.axel.after.21', 'My volcano is perfectly safe. Go on, give it a tap.'],
  ['world.axel.after.22', 'The first time you pass a lesson, look out. A lost treasure might start sparkling somewhere in the school.'],
  ['world.axel.after.23', 'Have you tried my telescope yet? Tap it and see.'],
  ['world.axel.after.24', 'There is a pond in the hall, and it is not only fish down there. Bring a rod!', 'plaza'],
  ['world.axel.after.25', 'My games corner is full of science. I call it very serious research.'],
];

const INKWELL = [
  ['world.inkwell.after.1', 'Welcome to English! Everything you need is on the English board.'],
  ['world.inkwell.after.2', 'Fancy a story? Curl up on a beanbag in the reading nook.'],
  ['world.inkwell.after.3', 'Did you know an octopus has three hearts? I use all three to love words!'],
  ['world.inkwell.after.4', 'The dot on top of a letter i has its own name. It is called a tittle.'],
  ['world.inkwell.after.5', 'The little word "set" has hundreds of different meanings.'],
  ['world.inkwell.after.6', 'Which building has the most stories? The library!'],
  ['world.inkwell.after.7', 'The quick brown fox jumps over the lazy dog. That sentence uses every letter of the alphabet!'],
  ['world.inkwell.after.8', 'A palindrome reads the same forwards and backwards. Try level, kayak and noon.'],
  ['world.inkwell.after.9', 'What starts with e, ends with e and has one letter in it? An envelope!'],
  ['world.inkwell.after.10', 'Look at the word rhythm. Not one a, e, i, o or u!'],
  ['world.inkwell.after.11', 'Which word is always spelled incorrectly? Incorrectly!'],
  ['world.inkwell.after.12', 'Queue sounds just like its first letter. The other four are waiting their turn.'],
  ['world.inkwell.after.13', 'An octopus squirts ink to escape from danger. I would rather save mine for stories.'],
  ['world.inkwell.after.14', 'With eight arms I can hold eight books at once. Turning the pages is the tricky bit.'],
  ['world.inkwell.after.15', 'Why did the comma fall out with the apostrophe? It was too possessive!'],
  ['world.inkwell.after.16', 'The word alphabet comes from the first two Greek letters, alpha and beta.'],
  ['world.inkwell.after.17', 'What do you call a dinosaur who knows lots of words? A thesaurus!'],
  ['world.inkwell.after.18', 'Dreamt is one of the very few words that end in mt. Can you think of another?'],
  ['world.inkwell.after.19', 'Why did the book join the police? It wanted to go under cover!'],
  ['world.inkwell.after.20', 'People were telling stories long before anyone could write them down.'],
  ['world.inkwell.after.21', 'Have you tried my typewriter? Give it a tap.'],
  ['world.inkwell.after.22', 'Careful with the book on the stand. It has a habit of flying off.'],
  ['world.inkwell.after.23', 'Letter Rain is the machine on the left of the games corner. Bring your best spelling, and an umbrella.', 'plaza'],
  ['world.inkwell.after.24', 'That big bookcase gets a bit restless. Tap it and you will see what I mean.'],
  ['world.inkwell.after.25', 'The glass cabinet in the trophy room opens your album. How many pages can you fill?'],
];

// Lines for special days, by season (js/content/world/seasons.js).
const HOOT_SPECIAL = {
  christmas: [
    ['world.owl.christmas.1', 'In the song about the twelve days of Christmas, there are 364 presents altogether. I checked!'],
    ['world.owl.christmas.2', 'What do you get if you cross a snowman with a baker? Frosty the dough man!'],
    ['world.owl.christmas.3', 'Every snowflake has six sides or six arms. Nature loves a hexagon.'],
  ],
  newyear: [
    ['world.owl.newyear.1', 'Happy New Year! There are 8,760 hours in most years. How will you spend yours?'],
    ['world.owl.newyear.2', 'A new year, and a whole new number to write the date with!'],
  ],
  easter: [
    ['world.owl.easter.1', 'Happy Easter! Half an egg plus half an egg makes one very messy desk.'],
    ['world.owl.easter.2', 'How do you share 12 chocolate eggs between 3 friends? Quickly, before I see them!'],
  ],
  summer: [
    ['world.owl.summer.1', 'Happy summer! A little maths now and then keeps the cobwebs away.'],
    ['world.owl.summer.2', 'How do you make seven even? Take away the s! Enjoy the sunshine.'],
  ],
  halloween: [
    ['world.owl.halloween.1', 'What is a ghost\'s favourite shape? A boo-merang!'],
    ['world.owl.halloween.2', 'A spider has 8 legs. How many legs do 5 spiders have? Too many for me!'],
  ],
  bonfire: [
    ['world.owl.bonfire.1', 'Remember, remember the fifth of November! Fireworks make wonderful circles in the sky.'],
    ['world.owl.bonfire.2', 'Loud bangs are not kind to owl ears. I shall be watching the fireworks from indoors.'],
  ],
  monday: [
    ['world.owl.monday.1', 'It is Monday! One seventh of the week, and the best seventh, if you ask me.'],
    ['world.owl.monday.2', 'Mondays are for counting. So are all the other days.'],
  ],
  friday: [
    ['world.owl.friday.1', 'It is Friday! Five days down and two to go. That makes seven.'],
    ['world.owl.friday.2', 'Happy Friday! I have a very exciting weekend of counting planned.'],
  ],
};

const AXEL_SPECIAL = {
  christmas: [
    ['world.axel.christmas.1', 'Reindeer eyes change colour, from gold in summer to blue in winter. That is real science!'],
    ['world.axel.christmas.2', 'What do snowmen eat for breakfast? Snowflakes!'],
    ['world.axel.christmas.3', 'I made a Christmas cracker in the lab. The bang was bigger than I planned.'],
  ],
  newyear: [
    ['world.axel.newyear.1', 'Happy New Year! The Earth is setting off on another lap of the Sun.'],
    ['world.axel.newyear.2', 'My New Year promise is fewer explosions. Slightly fewer.'],
  ],
  easter: [
    ['world.axel.easter.1', 'Happy Easter! Chocolate melts at just below the temperature of your body. That is why it melts in your mouth.'],
    ['world.axel.easter.2', 'Chicks have a tiny egg tooth to help them crack their shells. Isn\'t that clever?'],
  ],
  summer: [
    ['world.axel.summer.1', 'Happy summer! It is summer here because our half of the Earth is tilted towards the Sun.'],
    ['world.axel.summer.2', 'Summer is the best time for minibeast hunting. Look under a log, then put it back gently.'],
  ],
  halloween: [
    ['world.axel.halloween.1', 'Bats are the only mammals that can truly fly. Not spooky, just brilliant!'],
    ['world.axel.halloween.2', 'Why didn\'t the skeleton go to the party? It had no body to go with!'],
  ],
  bonfire: [
    ['world.axel.bonfire.1', 'Different metals make the colours in fireworks. Copper burns blue and green!'],
    ['world.axel.bonfire.2', 'You see a firework before you hear it, because light travels much faster than sound.'],
  ],
  monday: [
    ['world.axel.monday.1', 'Monday is named after the Moon. A very scientific way to start the week!'],
    ['world.axel.monday.2', 'It is Monday, so I have cleaned all the test tubes. Well, one of them.'],
  ],
  friday: [
    ['world.axel.friday.1', 'It is Friday! The volcano has been looking forward to this all week.'],
    ['world.axel.friday.2', 'Happy Friday! Time for the experiment I saved for last.'],
  ],
};

const INKWELL_SPECIAL = {
  christmas: [
    ['world.inkwell.christmas.1', 'What do elves learn at school? The elf-abet!'],
    ['world.inkwell.christmas.2', 'Charles Dickens wrote A Christmas Carol in only about six weeks!'],
    ['world.inkwell.christmas.3', 'I have written eight Christmas cards at once. One for each arm.'],
  ],
  newyear: [
    ['world.inkwell.newyear.1', 'Happy New Year! A new year is like a new notebook. What will you write in yours?'],
    ['world.inkwell.newyear.2', 'January is named after Janus, a Roman god with two faces. One looked back and one looked forward.'],
  ],
  easter: [
    ['world.inkwell.easter.1', 'Happy Easter! What do you call a rabbit who tells good jokes? A funny bunny!'],
    ['world.inkwell.easter.2', 'I hid an egg behind a book and now I cannot remember which book.'],
  ],
  summer: [
    ['world.inkwell.summer.1', 'Happy summer! A good book fits in any suitcase.'],
    ['world.inkwell.summer.2', 'My favourite place to read in summer is the seaside. I have family there.'],
  ],
  halloween: [
    ['world.inkwell.halloween.1', 'What is a witch\'s best subject? Spelling!'],
    ['world.inkwell.halloween.2', 'Halloween is short for All Hallows\' Even, the evening before All Hallows\' Day.'],
  ],
  bonfire: [
    ['world.inkwell.bonfire.1', 'Fizz, bang, whoosh! Words that sound like what they mean are called onomatopoeia.'],
    ['world.inkwell.bonfire.2', 'Can you think of three sparkling words for a firework? I like dazzling, glittering and whizzing.'],
  ],
  monday: [
    ['world.inkwell.monday.1', 'It is Monday! A blank page, a full pot of ink and a whole week to write.'],
    ['world.inkwell.monday.2', 'Every good week starts with a capital letter. So does Monday!'],
  ],
  friday: [
    ['world.inkwell.friday.1', 'It is Friday! Every good week deserves an exclamation mark!'],
    ['world.inkwell.friday.2', 'Happy Friday! Have you picked a story for the weekend?'],
  ],
};

// Each teacher: the name shown on the card and their lines. spot.talk picks one.
export const RESIDENTS = {
  owl: { name: 'Professor Hoot', lines: HOOT, special: HOOT_SPECIAL },
  axel: { name: 'Dr Axel', lines: AXEL, special: AXEL_SPECIAL },
  inkwell: { name: 'Mr Inkwell', lines: INKWELL, special: INKWELL_SPECIAL },
};

// Before 12 noon: morning. 12 noon to 6pm: afternoon. After 6pm: evening.
export function residentGreeting(who, child, date = new Date()) {
  const r = RESIDENTS[who] || RESIDENTS.owl;
  const h = date.getHours();
  const [gid, hello] = h < 12 ? GREET.morning : h < 18 ? GREET.afternoon : GREET.evening;
  const lines = child.plaza_games_on === false ? r.lines.filter((l) => l[2] !== 'plaza') : r.lines;
  const [aid, more] = lineFor(`${child.id}.${who}`, lines, r.special, (l) => l[0], date);
  return { name: r.name, id: `${gid}+${aid}`, text: `${hello}, ${child.nickname}! ${more}` };
}
