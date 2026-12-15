// What the owl teacher in Sumerset says. She greets the child by name with good morning,
// good afternoon or good evening, by the time on the device. Each line has a stable id for a
// recorded voice later (the name is said separately). UK spelling, no em dashes.

export const OWL_NAME = 'Professor Hoot';

const GREET = {
  morning: ['world.owl.morning', 'Good morning'],
  afternoon: ['world.owl.afternoon', 'Good afternoon'],
  evening: ['world.owl.evening', 'Good evening'],
};

const AFTER = [
  ['world.owl.after.1', 'Welcome to Sumerset. The Maths board is ready for you.'],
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
