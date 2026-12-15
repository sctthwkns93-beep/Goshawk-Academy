// Question of the day: one maths question a day for the whole family (each child answers it
// once). Picked by the date, so every device shows the same question on the same day. Pitched
// around Year 4 so the whole of KS2 can have a go. Stable ids for recorded audio later.
// UK spelling, no em dashes. To add questions, add to the end of the list.

export const QOTD = [
  ['qotd.001', 'What is 25 × 4?', ['90', '100', '104', '125'], '100', '4 quarters make a whole, and 4 lots of 25 make 100.'],
  ['qotd.002', 'How many minutes are there in 3 hours?', ['90', '120', '180', '300'], '180', 'Each hour has 60 minutes. 60 × 3 = 180.'],
  ['qotd.003', 'Which number is in both the 3 and the 4 times tables?', ['8', '9', '16', '24'], '24', '3 × 8 = 24 and 4 × 6 = 24.'],
  ['qotd.004', 'What is half of 350?', ['125', '150', '175', '185'], '175', 'Half of 300 is 150 and half of 50 is 25. 150 + 25 = 175.'],
  ['qotd.005', 'How many sides does a hexagon have?', ['5', '6', '7', '8'], '6', 'Hex means six. Think of a cell in a honeycomb.'],
  ['qotd.006', 'Which is the biggest fraction?', ['1/2', '1/3', '1/4', '1/5'], '1/2', 'Sharing a whole between fewer parts makes each part bigger.'],
  ['qotd.007', 'What is 1,000 take away 1?', ['99', '909', '999', '1,001'], '999', 'One less than one thousand is nine hundred and ninety nine.'],
  ['qotd.008', 'A pizza has 8 equal slices. You eat 2. What fraction is left?', ['2/8', '5/8', '6/8', '8/6'], '6/8', '8 take away 2 leaves 6 slices out of 8. That is the same as 3/4.'],
  ['qotd.009', 'What comes next: 2, 4, 8, 16, ...?', ['18', '24', '32', '36'], '32', 'Each number is double the one before. Double 16 is 32.'],
  ['qotd.010', 'How many centimetres are in 2 metres?', ['20', '120', '200', '2,000'], '200', 'There are 100 cm in 1 metre, so 200 cm in 2 metres.'],
  ['qotd.011', 'What is 7 × 8?', ['54', '56', '63', '64'], '56', 'Remember 5, 6, 7, 8: 56 = 7 × 8.'],
  ['qotd.012', 'How many days are in a leap year?', ['364', '365', '366', '367'], '366', 'A leap year has an extra day, 29 February.'],
  ['qotd.013', 'What is the value of the 4 in 3,482?', ['4', '40', '400', '4,000'], '400', 'The 4 is in the hundreds column.'],
  ['qotd.014', 'How many degrees are in a right angle?', ['45', '90', '180', '360'], '90', 'A right angle is a quarter turn. A full turn is 360 degrees, and 360 ÷ 4 = 90.'],
  ['qotd.015', 'Which of these is a prime number?', ['9', '15', '17', '21'], '17', '17 can only be divided exactly by 1 and 17.'],
  ['qotd.016', 'What is 0.5 as a percentage?', ['5%', '0.5%', '50%', '500%'], '50%', '0.5 is a half, and a half of 100% is 50%.'],
  ['qotd.017', 'A toy costs £3.45. You pay with £5. How much change do you get?', ['£1.45', '£1.55', '£1.65', '£2.55'], '£1.55', 'Count up: £3.45 to £3.50 is 5p, then £3.50 to £5 is £1.50. That makes £1.55.'],
  ['qotd.018', 'What is 15:30 on a 12-hour clock?', ['1:30 pm', '3:30 am', '3:30 pm', '5:30 pm'], '3:30 pm', 'Take 12 from 15 to get 3. It is after midday, so it is pm.'],
  ['qotd.019', 'How many grams are in 1 kilogram?', ['10', '100', '1,000', '10,000'], '1,000', 'Kilo means a thousand.'],
  ['qotd.020', 'What is 9 × 9?', ['18', '72', '81', '99'], '81', '9 × 9 = 81. That is 9 squared.'],
  ['qotd.021', 'Which decimal is the same as 3/4?', ['0.34', '0.43', '0.75', '7.5'], '0.75', '1/4 is 0.25, so 3/4 is 3 lots of 0.25, which is 0.75.'],
  ['qotd.022', 'Round 467 to the nearest hundred.', ['400', '460', '470', '500'], '500', '467 is nearer to 500 than to 400.'],
  ['qotd.023', 'How many edges does a cube have?', ['6', '8', '10', '12'], '12', '4 edges round the top, 4 round the bottom and 4 going up the sides.'],
  ['qotd.024', 'What is 120 ÷ 10?', ['1.2', '12', '102', '1,200'], '12', 'Dividing by 10 moves every digit one place to the right.'],
  ['qotd.025', 'Which Roman numeral means 50?', ['V', 'X', 'L', 'C'], 'L', 'V is 5, X is 10, L is 50 and C is 100.'],
  ['qotd.026', 'Sam has 3 bags with 6 sweets in each. He eats 4. How many are left?', ['12', '14', '15', '18'], '14', '3 × 6 = 18 sweets. 18 take away 4 is 14.'],
  ['qotd.027', 'Which number is the smallest?', ['-5', '-1', '0', '3'], '-5', 'On a number line, -5 is furthest to the left.'],
  ['qotd.028', 'What is 6 × 0?', ['0', '1', '6', '60'], '0', 'Any number times 0 is 0. Six lots of nothing is nothing!'],
  ['qotd.029', 'How many seconds are in 2 minutes?', ['60', '100', '120', '200'], '120', 'Each minute has 60 seconds. 60 × 2 = 120.'],
  ['qotd.030', 'Which kind of angle is bigger than a right angle but smaller than a straight line?', ['Acute', 'Obtuse', 'Reflex', 'Right'], 'Obtuse', 'Acute angles are smaller than a right angle. Obtuse ones are between 90 and 180 degrees.'],
  ['qotd.031', 'What is 1/4 of 20?', ['4', '5', '10', '80'], '5', 'Share 20 into 4 equal groups: 20 ÷ 4 = 5.'],
  ['qotd.032', 'What comes next: 100, 75, 50, ...?', ['0', '25', '30', '45'], '25', 'The numbers go down by 25 each time.'],
  ['qotd.033', 'How many millilitres are in 1 litre?', ['10', '100', '1,000', '10,000'], '1,000', 'Milli means a thousandth, so 1,000 ml make 1 litre.'],
  ['qotd.034', 'What is 48 + 52?', ['90', '96', '100', '110'], '100', '8 + 2 = 10, then 40 + 50 + 10 = 100.'],
  ['qotd.035', 'How many lines of symmetry does a square have?', ['1', '2', '4', '8'], '4', 'Two lines go through the middles of the sides and two go corner to corner.'],
].map(([id, prompt, options, answer, why]) => ({ id, prompt, options, answer, why }));

// Day number from the calendar date (the same everywhere on that date).
function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// Today's question. The options are turned round by the day too, so the right answer is not
// always in the same place.
export function questionForDay(date = new Date()) {
  const n = dayNumber(date);
  const q = QOTD[n % QOTD.length];
  const turn = n % q.options.length;
  return { ...q, options: [...q.options.slice(turn), ...q.options.slice(0, turn)] };
}
