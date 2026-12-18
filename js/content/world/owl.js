// What the room residents say: the owl teacher in Sumerset, Dr Axel in Fossil Falls and
// Mr Inkwell in Verbshire.
// The owl teacher: She greets the child by name with good morning,
// good afternoon or good evening, by the time on the device. Each line has a stable id for a
// recorded voice later (the name is said separately). UK spelling, no em dashes.

export const OWL_NAME = 'Professor Hoot';

const GREET = {
  morning: ['world.owl.morning', 'Good morning'],
  afternoon: ['world.owl.afternoon', 'Good afternoon'],
  evening: ['world.owl.evening', 'Good evening'],
};

const AFTER = [
  ['world.owl.after.1', 'Welcome to Maths. The Maths board is ready for you.'],
  ['world.owl.after.2', 'Fancy some maths? Pick something on the board.'],
  ['world.owl.after.3', 'Lovely to see you. Try a game in the corner when you have done some practice.'],
];

// Before 12 noon: morning. 12 noon to 6pm: afternoon. After 6pm: evening.
export function owlGreeting(name, date = new Date(), turn = 0) {
  const h = date.getHours();
  const [gid, hello] = h < 12 ? GREET.morning : h < 18 ? GREET.afternoon : GREET.evening;
  const [aid, more] = AFTER[turn % AFTER.length];
  return { id: `${gid}+${aid}`, text: `${hello}, ${name}! ${more}` };
}

// Dr Axel, the axolotl scientist in Fossil Falls (spot talk: 'axel').
const AXEL_AFTER = [
  ['world.axel.after.1', 'Welcome to my laboratory! The Science board is ready when you are.'],
  ['world.axel.after.2', 'Tap the experiments around the lab to see what they do.'],
  ['world.axel.after.3', 'Did you know axolotls can grow back a lost leg? Science is amazing!'],
];

// Mr Inkwell, the octopus English teacher in Verbshire (spot talk: 'inkwell').
const INKWELL_AFTER = [
  ['world.inkwell.after.1', 'Welcome to English! Everything you need is on the English board.'],
  ['world.inkwell.after.2', 'Fancy a story? Curl up on a beanbag in the reading nook.'],
  ['world.inkwell.after.3', 'Did you know an octopus has three hearts? I use all three to love words!'],
];

// Maggie the Magpie, curator of the trophy room (spot talk: 'magpie'). Magpies love shiny things!
// When tapped (not on arrival) she gives a tip about the child's nearest goal instead (world.js).
const MAGPIE_AFTER = [
  ['world.magpie.after.1', 'Welcome to the Trophy room! Everything you earn is kept safe here, polished and shining.'],
  ['world.magpie.after.2', 'I do love a shiny trophy. Come and tell me when you win another one!'],
  ['world.magpie.after.3', 'Have a good look round. The cases fill up as you earn badges.'],
];

// Each resident: name shown on the card, and the lines after the greeting. spot.talk picks one.
export const RESIDENTS = {
  owl: { name: OWL_NAME, after: AFTER },
  axel: { name: 'Dr Axel', after: AXEL_AFTER },
  inkwell: { name: 'Mr Inkwell', after: INKWELL_AFTER },
  magpie: { name: 'Maggie the Magpie', after: MAGPIE_AFTER },
};

export function residentGreeting(who, name, date = new Date(), turn = 0) {
  const r = RESIDENTS[who] || RESIDENTS.owl;
  const h = date.getHours();
  const [gid, hello] = h < 12 ? GREET.morning : h < 18 ? GREET.afternoon : GREET.evening;
  const [aid, more] = r.after[turn % r.after.length];
  return { name: r.name, id: `${gid}+${aid}`, text: `${hello}, ${name}! ${more}` };
}
