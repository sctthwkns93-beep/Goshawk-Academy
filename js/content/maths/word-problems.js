// Maths word problems for Years 2 to 6. Each template makes a fresh problem with random numbers
// and names. Add, change or remove templates freely; answers are always worked out in code.
//
// Template: { id, year, min, make(r) } where min is the lowest level it appears at (1 to 10)
// and make returns { text, answer, unit, money, hint, steps } (steps = worked explanation lines).
// For a time answer use { text, choices, answer } instead (tap buttons).
import { rand, pick, n, choices, shuffle, sayFractions } from './topics/helpers.js';
import { TOPIC_YEARS } from './topics/index.js';

// Made-up names, each with the pronoun the problems use for them.
export const NAMES = [
  ['Amara', 'she'], ['Ben', 'he'], ['Chen', 'he'], ['Daisy', 'she'], ['Elijah', 'he'], ['Fatima', 'she'], ['George', 'he'],
  ['Hana', 'she'], ['Isaac', 'he'], ['Jaya', 'she'], ['Kofi', 'he'], ['Lily', 'she'], ['Mateo', 'he'], ['Nia', 'she'],
  ['Oscar', 'he'], ['Priya', 'she'], ['Ravi', 'he'], ['Sofia', 'she'], ['Theo', 'he'], ['Zara', 'she'], ['Leo', 'he'],
  ['Maya', 'she'], ['Noah', 'he'], ['Ruby', 'she'], ['Aisha', 'she'], ['Finn', 'he'],
];

// Make he/she, his/her match the first name in the problem.
function matchPronouns(text, pronoun) {
  const swaps = pronoun === 'he'
    ? [[/\bShe\b/g, 'He'], [/\bshe\b/g, 'he'], [/\bher\b/g, 'his']]
    : [[/\bHe\b/g, 'She'], [/\bhe\b/g, 'she'], [/\bhis\b/g, 'her']];
  return swaps.reduce((t, [from, to]) => t.replace(from, to), text);
}

const gbp = (x) => `£${x.toFixed(2)}`;
const pence = (p) => (p >= 100 ? gbp(p / 100) : `${p}p`);
const two = (x) => String(x).padStart(2, '0');
const hm = (mins) => `${two(Math.floor(mins / 60) % 24)}:${two(mins % 60)}`;
const dur = (mins) => (mins >= 60 ? `${Math.floor(mins / 60)} hour${mins >= 120 ? 's' : ''}${mins % 60 ? ` ${mins % 60} minutes` : ''}` : `${mins} minutes`);
const round2 = (x) => Math.round(x * 100) / 100;

function timeChoices(answerMins) {
  return choices(hm(answerMins), () => hm(answerMins + pick([-60, 60, -10, 10, -5, 5, -30, 30])));
}

export const WORD_TEMPLATES = [
  // ---------- Year 2 (short sentences, numbers to 100, tables of 2, 5 and 10; money in pence only) ----------
  { id: 'y2.shells', year: 2, min: 1, make: ({ a }) => { const x = rand(11, 60); const y = rand(2, 9); return {
    text: `${a} has ${x} shells. She finds ${y} more. How many shells now?`, answer: x + y, unit: 'shells',
    hint: 'More means add.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y2.birds', year: 2, min: 1, make: () => { const x = rand(12, 40); const y = rand(2, 9); return {
    text: `${x} birds sit in a tree. ${y} fly away. How many birds are left?`, answer: x - y, unit: 'birds',
    hint: 'Some fly away, so take away.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y2.socks', year: 2, min: 1, make: () => { const k = rand(2, 10); return {
    text: `How many socks are in ${k} pairs?`, answer: k * 2, unit: 'socks',
    hint: 'A pair is 2. Count in 2s.', steps: [`${k} × 2 = ${k * 2}`] }; } },
  { id: 'y2.fingers', year: 2, min: 1, make: () => { const k = rand(2, 9); return {
    text: `${k} children each hold up 10 fingers. How many fingers is that?`, answer: k * 10, unit: 'fingers',
    hint: 'Count in tens.', steps: [`${k} × 10 = ${k * 10}`] }; } },
  { id: 'y2.halfgrapes', year: 2, min: 1, make: ({ a }) => { const x = rand(2, 10) * 2; return {
    text: `${a} has ${x} grapes. She eats half of them. How many does she eat?`, answer: x / 2, unit: 'grapes',
    hint: 'Half means share into 2 equal parts.', steps: [`Half of ${x} is ${x / 2}`] }; } },
  { id: 'y2.tower', year: 2, min: 1, make: () => { const x = rand(1, 7) * 10; const y = rand(1, 9 - x / 10) * 10; return {
    text: `A tower has ${x} red bricks and ${y} blue bricks. How many bricks altogether?`, answer: x + y, unit: 'bricks',
    hint: 'Altogether means add. Add the tens.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y2.hands', year: 2, min: 2, make: () => { const k = rand(2, 10); return {
    text: `One hand has 5 fingers. How many fingers are on ${k} hands?`, answer: k * 5, unit: 'fingers',
    hint: 'Count in 5s.', steps: [`${k} × 5 = ${k * 5}`] }; } },
  { id: 'y2.share', year: 2, min: 2, make: ({ a }) => { const d = pick([2, 5, 10]); const each = rand(2, d === 10 ? 6 : 9); return {
    text: `${a} shares ${d * each} cards with ${d} friends. They all get the same. How many cards does each friend get?`, answer: each, unit: 'cards',
    hint: `Share into ${d} equal groups.`, steps: [`${d * each} ÷ ${d} = ${each}`] }; } },
  { id: 'y2.stamps', year: 2, min: 2, make: ({ a, b }) => { const y = rand(12, 45); const x = y + pick([10, 20, 30, rand(2, 9)]); return {
    text: `${a} has ${x} stamps. ${b} has ${y} stamps. How many more does ${a} have?`, answer: x - y, unit: 'stamps',
    hint: 'How many more means find the difference.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y2.ribbon', year: 2, min: 2, make: () => { const x = rand(3, 9) * 10; const y = rand(1, x / 10 - 1) * 10; return {
    text: `A ribbon is ${x} cm long. ${y} cm is cut off. How long is it now, in cm?`, answer: x - y, unit: 'cm',
    hint: 'Some is cut off, so take away.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y2.sweetcost', year: 2, min: 2, make: ({ a }) => { const x = rand(5, 40); const y = rand(5, 40); return {
    text: `${a} buys an apple for ${x}p and a pear for ${y}p. How many pence does she spend?`, answer: x + y, unit: 'pence',
    hint: 'Add the two prices.', steps: [`${x}p + ${y}p = ${x + y}p`] }; } },
  { id: 'y2.classes', year: 2, min: 3, make: () => { const x = rand(21, 32); const y = rand(21, 32); return {
    text: `There are ${x} children in one class and ${y} in another. How many children altogether?`, answer: x + y, unit: 'children',
    hint: 'Add the tens. Then add the ones.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y2.pages', year: 2, min: 3, make: ({ a }) => { const x = rand(40, 90); const y = rand(12, 36); return {
    text: `${a}'s book has ${x} pages. She has read ${y}. How many pages are left?`, answer: x - y, unit: 'pages',
    hint: 'Take away the pages she has read.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y2.change', year: 2, min: 3, make: ({ a }) => { const paid = pick([20, 50]); const x = rand(3, paid - 3); return {
    text: `${a} buys a badge for ${x}p. She pays with a ${paid}p coin. How much change, in pence?`, answer: paid - x, unit: 'pence',
    hint: `Count on from ${x} to ${paid}.`, steps: [`${paid}p - ${x}p = ${paid - x}p`] }; } },
  { id: 'y2.quartercake', year: 2, min: 3, make: () => { const each = rand(2, 8); return {
    text: `There are ${each * 4} cakes. A quarter of them are chocolate. How many are chocolate?`, answer: each, unit: 'cakes',
    hint: 'A quarter means share into 4 equal parts.', steps: [`${each * 4} shared into 4 equal parts is ${each}`] }; } },
  { id: 'y2.egghunt', year: 2, min: 3, make: ({ a, b }) => { const x = rand(3, 9); const y = rand(3, 9); const z = rand(3, 9); return {
    text: `${a} finds ${x} eggs, ${b} finds ${y} and Dad finds ${z}. How many eggs altogether?`, answer: x + y + z, unit: 'eggs',
    hint: 'Look for two numbers that make 10.', steps: [`${x} + ${y} = ${x + y}`, `${x + y} + ${z} = ${x + y + z}`] }; } },
  { id: 'y2.wheels', year: 2, min: 3, make: () => { const k = rand(2, 9); return {
    text: `Bikes have 2 wheels. ${k * 2} wheels are in the shed. How many bikes is that?`, answer: k, unit: 'bikes',
    hint: 'How many 2s make the number?', steps: [`${k * 2} ÷ 2 = ${k}`] }; } },
  { id: 'y2.film', year: 2, min: 3, make: () => { const h = rand(1, 9); const len = pick([1, 2, 3]); const words = (x) => `${((x + 11) % 12) + 1} o'clock`; return {
    text: `A party starts at ${h} o'clock. It lasts ${len} hour${len > 1 ? "s" : ""}. What time does it end?`, choices: choices(words(h + len), () => words(h + pick([0, 1, 2, 3, 4, 5]))), answer: words(h + len),
    hint: `Count on ${len} hour${len > 1 ? "s" : ""} from ${h}.`, steps: [`${len} hour${len > 1 ? "s" : ""} after ${h} o'clock is ${words(h + len)}`] }; } },
  { id: 'y2.thirdballoons', year: 2, min: 4, make: () => { const each = rand(2, 8); return {
    text: `A clown has ${each * 3} balloons. He gives away a third of them. How many does he give away?`, answer: each, unit: 'balloons',
    hint: 'A third means share into 3 equal parts.', steps: [`${each * 3} shared into 3 equal parts is ${each}`] }; } },
  { id: 'y2.missingmarbles', year: 2, min: 4, make: ({ a }) => { const x = rand(12, 40); const y = rand(6, 30); return {
    text: `${a} had ${x} marbles. She won some more. Now she has ${x + y}. How many did she win?`, answer: y, unit: 'marbles',
    hint: 'Start with the total. Take away the marbles she had first.', steps: [`${x + y} - ${x} = ${y}`] }; } },
  { id: 'y2.bags', year: 2, min: 4, make: () => { const k = rand(2, 6); const extra = rand(1, 9); return {
    text: `There are ${k} bags of 10 potatoes and ${extra} more. How many potatoes altogether?`, answer: k * 10 + extra, unit: 'potatoes',
    hint: 'Work out the bags first. Then add the rest.', steps: [`${k} × 10 = ${k * 10}`, `${k * 10} + ${extra} = ${k * 10 + extra}`] }; } },
  { id: 'y2.bus', year: 2, min: 5, make: () => { const x = rand(20, 45); const off = rand(3, 12); const on = rand(3, 12); return {
    text: `${x} people are on a bus. ${off} get off and ${on} get on. How many are on the bus now?`, answer: x - off + on, unit: 'people',
    hint: 'Do it in two steps. First take away, then add.', steps: [`${x} - ${off} = ${x - off}`, `${x - off} + ${on} = ${x - off + on}`] }; } },
  { id: 'y2.toys', year: 2, min: 5, make: ({ a }) => { const p = pick([2, 5, 10]); const k = rand(2, p === 10 ? 4 : 6); const paid = p * k < 20 ? 20 : 50; return {
    text: `Stickers cost ${p}p each. ${a} buys ${k} and pays with a ${paid}p coin. How much change, in pence?`, answer: paid - p * k, unit: 'pence',
    hint: 'Work out the cost first. Then find the change.', steps: [`${k} × ${p}p = ${k * p}p`, `${paid}p - ${k * p}p = ${paid - k * p}p`] }; } },
  { id: 'y2.rows', year: 2, min: 5, make: () => { const p = pick([2, 5, 10]); const k = rand(3, 6); const gone = rand(1, p * k - 1); return {
    text: `Eggs sit in ${k} rows of ${p}. ${gone} ${gone === 1 ? "is" : "are"} used. How many eggs are left?`, answer: k * p - gone, unit: 'eggs',
    hint: 'Work out how many eggs there were first.', steps: [`${k} × ${p} = ${k * p}`, `${k * p} - ${gone} = ${k * p - gone}`] }; } },
  // ---------- Year 3 (numbers to 1,000; tables of 2, 3, 4, 5, 8 and 10; whole pounds or pence) ----------
  { id: 'y3.cards', year: 3, min: 1, make: ({ a }) => { const x = rand(120, 480); const y = rand(12, 90); return {
    text: `${a} has ${x} cards. She gets ${y} more. How many cards now?`, answer: x + y, unit: 'cards',
    hint: 'More means add.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y3.library', year: 3, min: 1, make: () => { const x = rand(150, 600); const y = rand(20, 120); return {
    text: `A library has ${x} books. ${y} are borrowed. How many books are left?`, answer: x - y, unit: 'books',
    hint: 'Borrowed books go away, so take away.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y3.packs', year: 3, min: 1, make: () => { const per = pick([3, 4, 8]); const k = rand(2, 10); return {
    text: `Yoghurts come in packs of ${per}. How many yoghurts are in ${k} packs?`, answer: per * k, unit: 'yoghurts',
    hint: `${k} lots of ${per}.`, steps: [`${k} × ${per} = ${per * k}`] }; } },
  { id: 'y3.teams', year: 3, min: 1, make: () => { const d = pick([3, 4, 8]); const k = rand(2, 10); return {
    text: `${d * k} children get into teams of ${d}. How many teams are there?`, answer: k, unit: 'teams',
    hint: `How many ${d}s make ${d * k}?`, steps: [`${d * k} ÷ ${d} = ${k}`] }; } },
  { id: 'y3.half', year: 3, min: 2, make: ({ a }) => { const d = pick([3, 4, 5]); const each = rand(2, 9); return {
    text: `${a} has ${d * each} marbles. 1/${d} of them are blue. How many are blue?`, answer: each, unit: 'marbles',
    hint: `Share into ${d} equal parts.`, steps: [`${d * each} ÷ ${d} = ${each}`] }; } },
  { id: 'y3.fruit', year: 3, min: 2, make: () => { const x = rand(105, 420); const y = rand(105, 420); return {
    text: `A shop sells ${x} apples on Monday and ${y} on Tuesday. How many apples is that altogether?`, answer: x + y, unit: 'apples',
    hint: 'Altogether means add.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y3.more', year: 3, min: 2, make: ({ a, b }) => { const y = rand(120, 350); const x = y + rand(15, 180); return {
    text: `${a} scores ${x} points. ${b} scores ${y} points. How many more points does ${a} score?`, answer: x - y, unit: 'points',
    hint: 'How many more means find the difference.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y3.ribbon', year: 3, min: 2, make: ({ a }) => { const x = rand(2, 6) * 100; const y = rand(11, 90); return {
    text: `${a} has ${x / 100} m of ribbon. She cuts off ${y} cm. How many centimetres are left?`, answer: x - y, unit: 'cm',
    hint: '1 m is 100 cm. Change the metres first.', steps: [`${x / 100} m = ${x} cm`, `${x} - ${y} = ${x - y} cm`] }; } },
  { id: 'y3.change', year: 3, min: 3, make: ({ a }) => { const paid = pick([100, 200, 500]); const x = rand(3, paid / 5 - 2) * 5; return {
    text: `${a} buys a drink for ${x}p. He pays with ${paid === 100 ? 'a £1 coin' : paid === 200 ? 'a £2 coin' : 'a £5 note'}. How much change, in pence?`, answer: paid - x, unit: 'pence',
    hint: `${paid === 100 ? '£1 is 100p.' : `£${paid / 100} is ${paid}p.`} Count on from ${x}.`, steps: [`${paid}p - ${x}p = ${paid - x}p`] }; } },
  { id: 'y3.tickets', year: 3, min: 3, make: () => { const k = rand(3, 9); const p = pick([3, 4, 5, 8]); return {
    text: `A cinema ticket costs £${p}. How much do ${k} tickets cost, in pounds?`, answer: k * p, unit: 'pounds',
    hint: `${k} lots of £${p}.`, steps: [`${k} × £${p} = £${k * p}`] }; } },
  { id: 'y3.coach', year: 3, min: 3, make: () => { const rows = rand(11, 24); const per = pick([3, 4]); return {
    text: `A coach has ${rows} rows of ${per} seats. How many seats are there?`, answer: rows * per, unit: 'seats',
    hint: 'Split the rows into tens and ones.', steps: [`${rows} × ${per} = ${rows * per}`] }; } },
  { id: 'y3.jug', year: 3, min: 3, make: () => { const cup = pick([50, 100, 120]); const k = rand(2, 4); const jug = cup * (k + rand(1, 3)); return {
    text: `A jug holds ${jug} ml of juice. ${k} cups of ${cup} ml are poured out. How many millilitres are left?`, answer: jug - k * cup, unit: 'ml',
    hint: 'First find how much is poured out.', steps: [`${k} × ${cup} = ${k * cup} ml`, `${jug} - ${k * cup} = ${jug - k * cup} ml`] }; } },
  { id: 'y3.lesson', year: 3, min: 4, make: () => { const h = rand(9, 15); const start = h * 60 + pick([0, 15, 30]); const len = pick([25, 35, 40, 45, 50]); return {
    text: `A lesson starts at ${hm(start)} and lasts ${len} minutes. What time does it finish?`, choices: timeChoices(start + len), answer: hm(start + len),
    hint: 'Count on to the next hour first.', steps: [`${hm(start)} + ${len} minutes = ${hm(start + len)}`] }; } },
  { id: 'y3.flowers', year: 3, min: 4, make: () => { const per = pick([4, 8]); const k = rand(3, 9); const extra = rand(2, per - 1); return {
    text: `A gardener has ${per * k + extra} bulbs. She plants them in rows of ${per}. How many full rows can she make?`, answer: k, unit: 'rows',
    hint: 'How many whole groups fit? Some bulbs are left over.', steps: [`${per} × ${k} = ${per * k}`, `${extra} bulbs are left over, so ${k} full rows`] }; } },
  { id: 'y3.fence', year: 3, min: 4, make: () => { const l = rand(6, 25); const w = rand(3, l - 1); return {
    text: `A garden is ${l} m long and ${w} m wide. How many metres of fence go all the way round it?`, answer: 2 * (l + w), unit: 'm',
    hint: 'Add all four sides.', steps: [`${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} m`] }; } },
  { id: 'y3.pages', year: 3, min: 5, make: ({ a }) => { const x = rand(180, 420); const m = rand(30, 80); const t = rand(30, 80); return {
    text: `A book has ${x} pages. ${a} reads ${m} on Monday and ${t} on Tuesday. How many pages are left?`, answer: x - m - t, unit: 'pages',
    hint: 'Find how many pages have been read first.', steps: [`${m} + ${t} = ${m + t}`, `${x} - ${m + t} = ${x - m - t}`] }; } },
  { id: 'y3.boxes', year: 3, min: 5, make: ({ a }) => { const per = pick([3, 4, 5, 8]); const k = rand(3, 9); const eat = rand(2, per * k - 3); return {
    text: `${a} buys ${k} boxes of ${per} cakes. ${eat} cakes are eaten. How many are left?`, answer: per * k - eat, unit: 'cakes',
    hint: 'How many cakes were there to start with?', steps: [`${k} × ${per} = ${per * k}`, `${per * k} - ${eat} = ${per * k - eat}`] }; } },
  { id: 'y3.shop', year: 3, min: 5, make: ({ a }) => { const k = rand(2, 4); const p = pick([3, 4, 5]); const q = rand(2, 9); const paid = k * p + q < 20 ? 20 : 50; return {
    text: `${a} buys ${k} books at £${p} each and a pen for £${q}. He pays with a £${paid} note. How much change, in pounds?`, answer: paid - k * p - q, unit: 'pounds',
    hint: 'Find the total cost first.', steps: [`${k} × £${p} = £${k * p}`, `£${k * p} + £${q} = £${k * p + q}`, `£${paid} - £${k * p + q} = £${paid - k * p - q}`] }; } },
  { id: 'y3.weigh', year: 3, min: 5, make: () => { const tin = pick([100, 150, 200]); const k = rand(2, 4); const bag = rand(1, 4) * 50; return {
    text: `A box holds ${k} tins of ${tin} g and a bag of ${bag} g. What do they weigh altogether, in grams?`, answer: k * tin + bag, unit: 'g',
    hint: 'Find the weight of the tins first.', steps: [`${k} × ${tin} = ${k * tin} g`, `${k * tin} + ${bag} = ${k * tin + bag} g`] }; } },
  { id: 'y3.outfits', year: 3, min: 6, make: ({ a }) => { const x = rand(3, 5); const y = rand(3, 5); return {
    text: `${a} has ${x} shirts and ${y} pairs of shorts. How many different outfits can she make?`, answer: x * y, unit: 'outfits',
    hint: 'Each shirt can go with every pair of shorts.', steps: [`${x} × ${y} = ${x * y}`] }; } },
  { id: 'y3.tower', year: 3, min: 6, make: () => { const x = rand(3, 9); const k = pick([3, 4, 8]); return {
    text: `A small tower is ${x} cm tall. A big tower is ${k} times as tall. How much taller is the big tower, in cm?`, answer: x * k - x, unit: 'cm',
    hint: 'Find the height of the big tower first.', steps: [`${x} × ${k} = ${x * k} cm`, `${x * k} - ${x} = ${x * k - x} cm`] }; } },
  { id: 'y3.journey', year: 3, min: 6, make: () => { const start = rand(8 * 12, 17 * 12) * 5; const len = rand(13, 23) * 5; return {
    text: `A bus leaves at ${hm(start)} and arrives at ${hm(start + len)}. How many minutes is the journey?`, answer: len, unit: 'minutes',
    hint: 'Count on to the next hour, then count the rest.', steps: [`From ${hm(start)} to ${hm(start + len)} is ${len} minutes`] }; } },
  { id: 'y3.collect', year: 3, min: 7, make: ({ a, b }) => { const x = rand(120, 260); const d = rand(25, 90); return {
    text: `${a} has ${x} stickers. ${b} has ${d} fewer than ${a}. How many stickers do they have altogether?`, answer: 2 * x - d, unit: 'stickers',
    hint: `Find how many ${b} has first.`, steps: [`${x} - ${d} = ${x - d}`, `${x} + ${x - d} = ${2 * x - d}`] }; } },
  { id: 'y3.secret', year: 3, min: 8, make: ({ a }) => { const k = pick([3, 4, 8]); const x = rand(3, 12); const c = rand(5, 30); return {
    text: `${a} thinks of a number. She multiplies it by ${k}, then adds ${c}. The answer is ${k * x + c}. What was the number?`, answer: x,
    hint: 'Work backwards and do the opposite of each step.', steps: [`${k * x + c} - ${c} = ${k * x}`, `${k * x} ÷ ${k} = ${x}`] }; } },
  // ---------- Year 4 ----------
  { id: 'y4.stickers', year: 4, min: 1, make: ({ a }) => { const x = rand(120, 480); const y = rand(105, 399); return {
    text: `${a} has ${x} stickers. She is given ${y} more. How many stickers does she have now?`, answer: x + y, unit: 'stickers',
    hint: 'More stickers means adding.', steps: [`${x} + ${y} = ${x + y}`] }; } },
  { id: 'y4.trip', year: 4, min: 1, make: () => { const x = rand(300, 650); const y = rand(110, 290); return {
    text: `A school has ${x} children. ${y} go on a trip. How many children stay at school?`, answer: x - y, unit: 'children',
    hint: 'Some children leave, so take away.', steps: [`${x} - ${y} = ${x - y}`] }; } },
  { id: 'y4.eggs', year: 4, min: 1, make: () => { const per = pick([6, 12]); const k = rand(3, 9); return {
    text: `Eggs come in boxes of ${per}. How many eggs are in ${k} boxes?`, answer: per * k, unit: 'eggs',
    hint: `${k} lots of ${per}.`, steps: [`${k} × ${per} = ${per * k}`] }; } },
  { id: 'y4.share', year: 4, min: 1, make: ({ a }) => { const kids = rand(3, 9); const each = rand(4, 12); return {
    text: `${a} shares ${kids * each} sweets equally between ${kids} friends. How many sweets does each friend get?`, answer: each, unit: 'sweets',
    hint: 'Sharing equally means dividing.', steps: [`${kids * each} ÷ ${kids} = ${each}`] }; } },
  { id: 'y4.flour', year: 4, min: 2, make: () => { const g = pick([150, 200, 250, 300]); const k = rand(2, 6); return {
    text: `A cake needs ${g} g of flour. How many grams of flour are needed for ${k} cakes?`, answer: g * k, unit: 'g',
    hint: 'Multiply the flour for one cake by the number of cakes.', steps: [`${g} × ${k} = ${g * k} g`] }; } },
  { id: 'y4.ribbon', year: 4, min: 2, make: ({ a }) => { const m = rand(1, 3); const cut = rand(15, 85); return {
    text: `${a} has a ribbon ${m} m long. She cuts off ${cut} cm. How many centimetres of ribbon are left?`, answer: m * 100 - cut, unit: 'cm',
    hint: '1 m = 100 cm. Change the metres into centimetres first.', steps: [`${m} m = ${m * 100} cm`, `${m * 100} - ${cut} = ${m * 100 - cut} cm`] }; } },
  { id: 'y4.bus', year: 4, min: 2, make: () => { const seats = pick([48, 52, 56, 60]); const taken = rand(20, seats - 5); return {
    text: `A bus has ${seats} seats. ${taken} people are sitting down. How many seats are empty?`, answer: seats - taken, unit: 'seats',
    hint: 'Take the people away from the number of seats.', steps: [`${seats} - ${taken} = ${seats - taken}`] }; } },
  { id: 'y4.change', year: 4, min: 3, make: ({ a }) => { const p = rand(25, 95) * 5; const paid = p < 500 ? 500 : 1000; return {
    text: `${a} buys a book for ${gbp(p / 100)}. He pays with a ${gbp(paid / 100).replace('.00', '')} note. How much change does he get?`, answer: (paid - p) / 100, money: true,
    hint: `Count on from ${gbp(p / 100)} to ${gbp(paid / 100)}.`, steps: [`${gbp(paid / 100)} - ${gbp(p / 100)} = ${gbp((paid - p) / 100)}`] }; } },
  { id: 'y4.swim', year: 4, min: 3, make: ({ a }) => { const start = rand(15 * 12, 18 * 12) * 5; const len = pick([30, 40, 45, 50]); return {
    text: `${a}'s swimming lesson starts at ${hm(start)} and lasts ${len} minutes. What time does it end?`, choices: timeChoices(start + len), answer: hm(start + len),
    hint: 'Count on the minutes. 60 minutes make an hour.', steps: [`${hm(start)} + ${len} minutes = ${hm(start + len)}`] }; } },
  { id: 'y4.chairs', year: 4, min: 3, make: () => { const rows = rand(5, 9); const per = rand(6, 10); const people = rows * per + rand(3, 15); return {
    text: `A hall has ${rows} rows of ${per} chairs. ${people} people come to a show. How many people do not have a chair?`, answer: people - rows * per, unit: 'people',
    hint: 'First find how many chairs there are altogether.', steps: [`${rows} × ${per} = ${rows * per} chairs`, `${people} - ${rows * per} = ${people - rows * per}`] }; } },
  { id: 'y4.marbles', year: 4, min: 3, make: ({ a }) => { const d = pick([2, 3, 4, 5]); const total = d * rand(4, 12); return {
    text: `${a} has ${total} marbles. She gives 1/${d} of them to her brother. How many marbles does she give away?`, answer: total / d, unit: 'marbles',
    hint: `To find 1/${d}, divide by ${d}.`, steps: [`${total} ÷ ${d} = ${total / d}`] }; } },
  { id: 'y4.comics', year: 4, min: 4, make: ({ a }) => { const k = rand(2, 4); const each = rand(2, 4); const drink = rand(5, 19) * 5; return {
    text: `${a} buys ${k} comics at £${each} each and a drink for ${drink}p. How much does he spend altogether?`, answer: round2(k * each + drink / 100), money: true,
    hint: 'Work out the comics first, then add the drink.', steps: [`${k} × £${each} = £${k * each}`, `£${k * each} + ${drink}p = ${gbp(k * each + drink / 100)}`] }; } },
  { id: 'y4.apples', year: 4, min: 4, make: () => { const per = rand(4, 8); const bags = rand(12, 30); return {
    text: `A farmer puts ${per * bags} apples into bags of ${per}. How many bags does she fill?`, answer: bags, unit: 'bags',
    hint: `How many ${per}s are in ${per * bags}?`, steps: [`${per * bags} ÷ ${per} = ${bags}`] }; } },
  { id: 'y4.pencils', year: 4, min: 4, make: () => { const per = rand(105, 250); const k = rand(3, 8); return {
    text: `A box holds ${per} pencils. How many pencils are in ${k} boxes?`, answer: per * k, unit: 'pencils',
    hint: `Multiply ${per} by ${k}.`, steps: [`${per} × ${k} = ${n(per * k)}`] }; } },
  { id: 'y4.fence', year: 4, min: 4, make: () => { const l = rand(6, 20); const w = rand(3, l - 1); return {
    text: `A rectangular garden is ${l} m long and ${w} m wide. How many metres of fence are needed to go all the way round?`, answer: 2 * (l + w), unit: 'm',
    hint: 'Add all four sides. A rectangle has two of each.', steps: [`${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} m`] }; } },
  { id: 'y4.reading', year: 4, min: 4, make: ({ a }) => { const m = rand(15, 35); return {
    text: `${a} reads for ${m} minutes every day. How many minutes does he read in one week?`, answer: m * 7, unit: 'minutes',
    hint: 'There are 7 days in a week.', steps: [`${m} × 7 = ${m * 7} minutes`] }; } },
  { id: 'y4.cans', year: 4, min: 5, make: () => { const stock = rand(11, 20) * 100 + rand(0, 9) * 10; const mon = rand(250, 450); const tue = rand(250, 450); return {
    text: `A shop has ${n(stock)} cans. It sells ${mon} on Monday and ${tue} on Tuesday. How many cans are left?`, answer: stock - mon - tue, unit: 'cans',
    hint: 'Add up how many were sold, then take that away.', steps: [`${mon} + ${tue} = ${mon + tue}`, `${n(stock)} - ${mon + tue} = ${n(stock - mon - tue)}`] }; } },
  { id: 'y4.tickets', year: 4, min: 5, make: () => { const ad = rand(5, 9); const ch = rand(2, ad - 1); const na = rand(1, 3); const nc = rand(2, 4); return {
    text: `Tickets cost £${ad} for an adult and £${ch} for a child. How much do ${na} adult${na > 1 ? 's' : ''} and ${nc} children pay altogether?`, answer: ad * na + ch * nc, money: true,
    hint: 'Work out the adults and the children separately, then add.', steps: [`${na} × £${ad} = £${ad * na}`, `${nc} × £${ch} = £${ch * nc}`, `£${ad * na} + £${ch * nc} = £${ad * na + ch * nc}`] }; } },
  { id: 'y4.jug', year: 4, min: 5, make: ({ a }) => { const l = rand(1, 3); const ml = pick([150, 200, 250]); const k = rand(2, Math.floor((l * 1000) / ml) - 1); return {
    text: `A jug holds ${l} litre${l > 1 ? 's' : ''} of juice. ${a} pours out ${k} glasses of ${ml} ml. How many millilitres are left?`, answer: l * 1000 - k * ml, unit: 'ml',
    hint: '1 litre = 1,000 ml.', steps: [`${l} litre${l > 1 ? 's' : ''} = ${n(l * 1000)} ml`, `${k} × ${ml} = ${n(k * ml)} ml`, `${n(l * 1000)} - ${n(k * ml)} = ${n(l * 1000 - k * ml)} ml`] }; } },
  { id: 'y4.minibus', year: 4, min: 5, make: () => { const seats = pick([8, 12, 15]); let kids; do { kids = rand(seats * 2 + 1, seats * 5); } while (kids % seats === 0); const buses = Math.ceil(kids / seats); return {
    text: `${kids} children are going on a trip. Each minibus seats ${seats}. How many minibuses are needed so everyone can go?`, answer: buses, unit: 'minibuses',
    hint: 'Divide, then think about the children left over. They need a minibus too!', steps: [`${kids} ÷ ${seats} = ${Math.floor(kids / seats)} remainder ${kids % seats}`, `The ${kids % seats} left over need one more minibus, so ${buses}.`] }; } },
  { id: 'y4.cafe', year: 4, min: 6, make: () => { let eggs; do { eggs = rand(30, 140); } while (eggs % 12 === 0); const boxes = Math.ceil(eggs / 12); return {
    text: `Eggs come in boxes of 12. A café needs ${eggs} eggs. How many boxes must it buy?`, answer: boxes, unit: 'boxes',
    hint: 'Divide by 12. If any eggs are still needed, buy one more box.', steps: [`${eggs} ÷ 12 = ${Math.floor(eggs / 12)} remainder ${eggs % 12}`, `One more box for the rest: ${boxes} boxes.`] }; } },
  { id: 'y4.cakes', year: 4, min: 6, make: () => { const d = pick([3, 4, 5]); const k = rand(1, d - 1); const total = d * rand(4, 10); const eaten = (total / d) * k; return {
    text: `There are ${total} cupcakes. ${k}/${d} of them are eaten. How many cupcakes are left?`, answer: total - eaten, unit: 'cupcakes',
    hint: `Find 1/${d} first, then ${k}/${d}. Then take that away.`, steps: [`${total} ÷ ${d} = ${total / d}`, `${total / d} × ${k} = ${eaten} eaten`, `${total} - ${eaten} = ${total - eaten}`] }; } },
  { id: 'y4.cold', year: 4, min: 6, make: () => { const noon = rand(2, 8); const fall = rand(noon + 2, noon + 10); return {
    text: `At midday the temperature was ${noon}°C. By midnight it had fallen by ${fall} degrees. What was the temperature at midnight?`, answer: noon - fall, unit: '°C', negative: true,
    hint: 'Count down to 0, then keep going below 0.', steps: [`${noon} - ${fall} = ${noon - fall}°C`] }; } },
  { id: 'y4.train', year: 4, min: 6, make: () => { const start = rand(7 * 12, 11 * 12) * 5; const len = rand(13, 25) * 5; return {
    text: `A train leaves at ${hm(start)}. The journey takes ${dur(len)}. What time does it arrive?`, choices: timeChoices(start + len), answer: hm(start + len),
    hint: 'Add the hours first, then the minutes.', steps: [`${hm(start)} + ${dur(len)} = ${hm(start + len)}`] }; } },
  { id: 'y4.saving', year: 4, min: 7, make: ({ a }) => { const w = rand(2, 5); const weeks = rand(5, 10); const spend = rand(5, w * weeks - 2) + pick([0, 0.5]); return {
    text: `${a} saves £${w} every week for ${weeks} weeks. Then she spends ${gbp(spend)} on a game. How much money does she have left?`, answer: round2(w * weeks - spend), money: true,
    hint: 'Work out how much she saved first.', steps: [`${weeks} × £${w} = £${w * weeks}`, `£${w * weeks} - ${gbp(spend)} = ${gbp(w * weeks - spend)}`] }; } },
  { id: 'y4.carpark', year: 4, min: 7, make: () => { const levels = rand(3, 6); const per = rand(35, 60); const cars = rand(levels * per - 80, levels * per - 5); return {
    text: `A car park has ${levels} levels with ${per} spaces on each level. ${cars} cars are parked. How many spaces are empty?`, answer: levels * per - cars, unit: 'spaces',
    hint: 'Find the total number of spaces first.', steps: [`${levels} × ${per} = ${levels * per} spaces`, `${levels * per} - ${cars} = ${levels * per - cars}`] }; } },
  { id: 'y4.carpet', year: 4, min: 7, make: () => { const l = rand(3, 8); const w = rand(2, 6); const cost = rand(5, 12); return {
    text: `A room is ${l} m long and ${w} m wide. Carpet costs £${cost} for each square metre. How much does it cost to carpet the room?`, answer: l * w * cost, money: true,
    hint: 'Find the area first: length × width.', steps: [`${l} × ${w} = ${l * w} square metres`, `${l * w} × £${cost} = £${l * w * cost}`] }; } },
  { id: 'y4.running', year: 4, min: 8, make: ({ a }) => { const km = pick([1.5, 2, 2.5, 3]); const days = rand(4, 7); return {
    text: `${a} runs ${km} km every day for ${days} days. How many metres does he run altogether?`, answer: km * 1000 * days, unit: 'm',
    hint: '1 km = 1,000 m.', steps: [`${km} km = ${n(km * 1000)} m`, `${n(km * 1000)} × ${days} = ${n(km * 1000 * days)} m`] }; } },
  { id: 'y4.cards', year: 4, min: 8, make: ({ a, b }) => { const times = rand(2, 4); const small = rand(8, 25); const total = small * (times + 1); return {
    text: `${a} has ${times} times as many cards as ${b}. Together they have ${total} cards. How many cards does ${a} have?`, answer: small * times, unit: 'cards',
    hint: `Think of ${b}'s cards as 1 part and ${a}'s as ${times} parts.`, steps: [`There are ${times + 1} equal parts: ${total} ÷ ${times + 1} = ${small}`, `${a} has ${times} parts: ${small} × ${times} = ${small * times}`] }; } },
  { id: 'y4.pasta', year: 4, min: 9, make: () => { const per = pick([50, 75, 100, 125]); const base = pick([2, 4]); const want = rand(3, 10); return {
    text: `A recipe for ${base} people uses ${per * base} g of pasta. How much pasta is needed for ${want} people?`, answer: per * want, unit: 'g',
    hint: 'Find how much pasta one person needs first.', steps: [`${per * base} ÷ ${base} = ${per} g each`, `${per} × ${want} = ${per * want} g`] }; } },

  // ---------- Year 5 ----------
  { id: 'y5.town', year: 5, min: 1, make: () => { const pop = rand(20000, 80000); const move = rand(1200, 6000); return {
    text: `A town has ${n(pop)} people. ${n(move)} people move away. How many people live there now?`, answer: pop - move, unit: 'people',
    hint: 'People leaving means take away.', steps: [`${n(pop)} - ${n(move)} = ${n(pop - move)}`] }; } },
  { id: 'y5.stadium', year: 5, min: 1, make: () => { const cap = rand(20, 60) * 1000; const fans = rand(cap - 9000, cap - 500); return {
    text: `A stadium holds ${n(cap)} fans. ${n(fans)} fans come to a match. How many seats are empty?`, answer: cap - fans, unit: 'seats',
    hint: 'Take the fans away from the number of seats.', steps: [`${n(cap)} - ${n(fans)} = ${n(cap - fans)}`] }; } },
  { id: 'y5.printer', year: 5, min: 1, make: () => { const ppm = rand(12, 35); const mins = rand(8, 25); return {
    text: `A printer prints ${ppm} pages a minute. How many pages does it print in ${mins} minutes?`, answer: ppm * mins, unit: 'pages',
    hint: 'Multiply pages per minute by minutes.', steps: [`${ppm} × ${mins} = ${ppm * mins}`] }; } },
  { id: 'y5.packs', year: 5, min: 2, make: () => { const per = pick([6, 8, 12, 25]); const packs = rand(40, 200); return {
    text: `A school orders ${n(per * packs)} pencils. They come in packs of ${per}. How many packs is that?`, answer: packs, unit: 'packs',
    hint: `Divide by ${per}.`, steps: [`${n(per * packs)} ÷ ${per} = ${packs}`] }; } },
  { id: 'y5.jacket', year: 5, min: 2, make: ({ a }) => { const j = rand(1500, 4500) / 100; const s = rand(1500, 4000) / 100; return {
    text: `${a} buys a jacket for ${gbp(j)} and shoes for ${gbp(s)}. How much does he spend?`, answer: round2(j + s), money: true,
    hint: 'Add the pounds and pence carefully. Line up the decimal points.', steps: [`${gbp(j)} + ${gbp(s)} = ${gbp(j + s)}`] }; } },
  { id: 'y5.plank', year: 5, min: 2, make: () => { const l = rand(25, 60) / 10; const cut = rand(50, Math.round(l * 100) - 30) / 100; return {
    text: `A plank of wood is ${l} m long. ${cut} m is cut off. How long is the piece that is left?`, answer: round2(l - cut), unit: 'm', decimals: true,
    hint: 'Line up the decimal points. You may need to write a 0 to make the same number of places.', steps: [`${l.toFixed(2)} - ${cut.toFixed(2)} = ${round2(l - cut)} m`] }; } },
  { id: 'y5.sale', year: 5, min: 3, make: () => { const price = rand(4, 16) * 10; const pc = pick([10, 20, 25, 50]); const off = (price * pc) / 100; return {
    text: `A coat costs £${price}. In a sale the price is reduced by ${pc}%. What is the sale price?`, answer: price - off, money: true,
    hint: `Find ${pc}% of £${price}, then take it away.`, steps: [`${pc}% of £${price} = £${off}`, `£${price} - £${off} = £${price - off}`] }; } },
  { id: 'y5.dogs', year: 5, min: 3, make: () => { const d = pick([4, 8]); const k = rand(1, d - 1); const cls = d * rand(3, 4); return {
    text: `There are ${cls} children in a class. ${k}/${d} of them have a pet dog. How many children have a pet dog?`, answer: (cls / d) * k, unit: 'children',
    hint: `Find 1/${d} of ${cls}, then multiply by ${k}.`, steps: [`${cls} ÷ ${d} = ${cls / d}`, `${cls / d} × ${k} = ${(cls / d) * k}`] }; } },
  { id: 'y5.coach', year: 5, min: 3, make: () => { const start = rand(8 * 12, 11 * 12) * 5; const len = rand(20, 60) * 5 + pick([0, 0, 5]); return {
    text: `A coach leaves at ${hm(start)} and arrives at ${hm(start + len)}. How many minutes does the journey take?`, answer: len, unit: 'minutes',
    hint: 'Count on to the next hour, then whole hours, then the minutes left.', steps: [`From ${hm(start)} to ${hm(start + len)} is ${dur(len)}`, `That is ${len} minutes.`] }; } },
  { id: 'y5.bottles', year: 5, min: 3, make: () => { const l = pick([0.5, 0.75, 1.25, 1.5, 2.5]); const k = rand(2, 8); return {
    text: `A bottle holds ${l} litres of water. How many millilitres are in ${k} bottles?`, answer: l * 1000 * k, unit: 'ml',
    hint: '1 litre = 1,000 ml.', steps: [`${l} litres = ${n(l * 1000)} ml`, `${n(l * 1000)} × ${k} = ${n(l * 1000 * k)} ml`] }; } },
  { id: 'y5.wage', year: 5, min: 4, make: ({ a }) => { const rate = rand(14, 22) / 2; const hours = rand(3, 8); return {
    text: `${a} earns ${gbp(rate)} an hour. How much does she earn in ${hours} hours?`, answer: round2(rate * hours), money: true,
    hint: 'Multiply the pay for one hour by the number of hours.', steps: [`${gbp(rate)} × ${hours} = ${gbp(rate * hours)}`] }; } },
  { id: 'y5.theatre', year: 5, min: 4, make: () => { const rows = rand(18, 35); const seats = rand(24, 45); return {
    text: `A theatre has ${rows} rows with ${seats} seats in each row. How many seats are there altogether?`, answer: rows * seats, unit: 'seats',
    hint: 'Use long multiplication: split one number into tens and ones.', steps: [`${rows} × ${seats} = ${n(rows * seats)}`] }; } },
  { id: 'y5.coaches', year: 5, min: 4, make: () => { const cap = pick([48, 52, 57]); let people; do { people = rand(cap * 4, cap * 10); } while (people % cap === 0); const k = Math.ceil(people / cap); return {
    text: `${people} people are going to a concert. Each coach carries ${cap} people. How many coaches are needed?`, answer: k, unit: 'coaches',
    hint: 'Divide, then round up so nobody is left behind.', steps: [`${people} ÷ ${cap} = ${Math.floor(people / cap)} remainder ${people % cap}`, `One more coach for the rest: ${k}.`] }; } },
  { id: 'y5.rope', year: 5, min: 4, make: () => { const m = rand(2, 6); const pieces = pick([4, 5, 8, 10]); return {
    text: `A rope ${m} m long is cut into ${pieces} equal pieces. How long is each piece in centimetres?`, answer: (m * 100) / pieces, unit: 'cm', decimals: true,
    hint: 'Change metres to centimetres first, then divide.', steps: [`${m} m = ${m * 100} cm`, `${m * 100} ÷ ${pieces} = ${(m * 100) / pieces} cm`] }; } },
  { id: 'y5.books', year: 5, min: 5, make: ({ a }) => { const p = pick([4.99, 5.5, 6.25, 7.99, 8.5]); const k = rand(2, 4); const have = pick([30, 40, 50]); return {
    text: `${a} has £${have}. She buys ${k} books costing ${gbp(p)} each. How much money does she have left?`, answer: round2(have - p * k), money: true,
    hint: 'Work out the cost of the books first.', steps: [`${k} × ${gbp(p)} = ${gbp(p * k)}`, `£${have} - ${gbp(p * k)} = ${gbp(have - p * k)}`] }; } },
  { id: 'y5.tank', year: 5, min: 5, make: () => { const d = pick([4, 5, 8, 10]); const k = rand(1, d - 1); const cap = d * rand(100, 400); const full = (cap / d) * k; return {
    text: `A water tank holds ${n(cap)} litres. It is ${k}/${d} full. How many more litres are needed to fill it?`, answer: cap - full, unit: 'litres',
    hint: `Find how much is in the tank (${k}/${d} of ${n(cap)}), then take it away from ${n(cap)}.`, steps: [`${n(cap)} ÷ ${d} × ${k} = ${n(full)} litres now`, `${n(cap)} - ${n(full)} = ${n(cap - full)} litres`] }; } },
  { id: 'y5.fishtank', year: 5, min: 5, make: () => { const l = rand(4, 9) * 10; const w = rand(2, 5) * 10; const h = rand(3, 6) * 10; return {
    text: `A fish tank is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cubic centimetres?`, answer: l * w * h, unit: 'cm³',
    hint: 'Volume = length × width × height.', steps: [`${l} × ${w} = ${n(l * w)}`, `${n(l * w)} × ${h} = ${n(l * w * h)} cm³`] }; } },
  { id: 'y5.cities', year: 5, min: 5, make: () => { const cold = -rand(3, 18); const warm = rand(2, 15); const city = pick(['Moscow', 'Oslo', 'Helsinki', 'Reykjavik']); return {
    text: `One winter morning it is ${cold}°C in ${city} and ${warm}°C in London. What is the difference in temperature?`, answer: warm - cold, unit: 'degrees',
    hint: 'Count from the minus temperature up to 0, then on to the other temperature.', steps: [`From ${cold} to 0 is ${-cold}`, `${-cold} + ${warm} = ${warm - cold} degrees`] }; } },
  { id: 'y5.partybags', year: 5, min: 5, make: () => { const bags = rand(8, 15); const each = rand(9, 16); return {
    text: `${n(bags * each)} sweets are shared equally between ${bags} party bags. How many sweets go in each bag?`, answer: each, unit: 'sweets',
    hint: 'Use short division.', steps: [`${bags * each} ÷ ${bags} = ${each}`] }; } },
  { id: 'y5.survey', year: 5, min: 6, make: () => { const people = pick([200, 300, 400, 500]); const pc = pick([15, 20, 25, 35, 40, 45]); return {
    text: `In a survey of ${people} people, ${pc}% said swimming was their favourite sport. How many people is that?`, answer: (people * pc) / 100, unit: 'people',
    hint: 'Find 1% (divide by 100) or 10%, then build up.', steps: [`1% of ${people} = ${people / 100}`, `${pc}% = ${people / 100} × ${pc} = ${(people * pc) / 100}`] }; } },
  { id: 'y5.parcels', year: 5, min: 6, make: () => { const kg = rand(12, 45) / 10; const g = rand(3, 19) * 50; return {
    text: `One parcel weighs ${kg} kg. Another weighs ${g} g. What do they weigh altogether, in grams?`, answer: kg * 1000 + g, unit: 'g',
    hint: '1 kg = 1,000 g. Change the kilograms into grams first.', steps: [`${kg} kg = ${n(kg * 1000)} g`, `${n(kg * 1000)} + ${g} = ${n(kg * 1000 + g)} g`] }; } },
  { id: 'y5.stationery', year: 5, min: 6, make: ({ a }) => { const pen = rand(7, 10) * 5; const npen = rand(2, 4); const book = rand(80, 130); const nbook = rand(1, 2); const spent = pen * npen + book * nbook; return {
    text: `${a} buys ${npen} pens at ${pen}p each and ${nbook} notebook${nbook > 1 ? 's' : ''} at ${pence(book)} each. How much change does he get from £5?`, answer: (500 - spent) / 100, money: true,
    hint: 'Work out the total cost first, then take it away from £5.', steps: [`${npen} × ${pen}p = ${pence(pen * npen)}`, `${nbook} × ${pence(book)} = ${pence(book * nbook)}`, `Total ${gbp(spent / 100)}. £5.00 - ${gbp(spent / 100)} = ${gbp((500 - spent) / 100)}`] }; } },
  { id: 'y5.field', year: 5, min: 6, make: () => { const side = rand(15, 95); return {
    text: `A square field has a perimeter of ${side * 4} m. How long is one side?`, answer: side, unit: 'm',
    hint: 'A square has 4 equal sides.', steps: [`${side * 4} ÷ 4 = ${side} m`] }; } },
  { id: 'y5.cycling', year: 5, min: 7, make: ({ a }) => { const sat = rand(105, 250) / 10; const sun = rand(1005, 2595) / 100; return {
    text: `${a} cycles ${sat} km on Saturday and ${sun} km on Sunday. How far does she cycle altogether?`, answer: round2(sat + sun), unit: 'km', decimals: true,
    hint: 'Line up the decimal points before adding.', steps: [`${sat.toFixed(2)} + ${sun.toFixed(2)} = ${round2(sat + sun)} km`] }; } },
  { id: 'y5.beads', year: 5, min: 7, make: () => { const r = rand(2, 4); const b = rand(r + 1, 7); const k = rand(3, 8); return {
    text: `On a necklace, for every ${r} red beads there are ${b} blue beads. There are ${r * k} red beads. How many blue beads are there?`, answer: b * k, unit: 'blue beads',
    hint: `How many groups of ${r} red beads are there?`, steps: [`${r * k} ÷ ${r} = ${k} groups`, `${k} × ${b} = ${b * k} blue beads`] }; } },
  { id: 'y5.pond', year: 5, min: 7, make: () => { const l = rand(10, 20); const w = rand(6, 12); const pl = rand(2, 5); const pw = rand(2, 4); return {
    text: `A garden is ${l} m by ${w} m. It has a pond that is ${pl} m by ${pw} m. The rest is grass. What is the area of the grass?`, answer: l * w - pl * pw, unit: 'm²',
    hint: 'Find the whole area, then take away the pond.', steps: [`${l} × ${w} = ${l * w} m²`, `${pl} × ${pw} = ${pl * pw} m²`, `${l * w} - ${pl * pw} = ${l * w - pl * pw} m²`] }; } },
  { id: 'y5.months', year: 5, min: 8, make: ({ a }) => { const per = pick([6.25, 7.5, 12.5, 15, 25]); const months = rand(4, 10); return {
    text: `${a} saves ${gbp(per)} every month. How many months will it take to save ${gbp(per * months)}?`, answer: months, unit: 'months',
    hint: 'Divide the total by the amount saved each month.', steps: [`${gbp(per * months)} ÷ ${gbp(per)} = ${months}`] }; } },
  { id: 'y5.bakery', year: 5, min: 8, make: () => { const per = pick([4, 6, 8]); const bags = rand(100, 300); const price = pick([1.2, 1.5, 2, 2.5]); return {
    text: `A bakery makes ${n(per * bags)} rolls and packs them in bags of ${per}. Each bag sells for ${gbp(price)}. How much money does the bakery make if it sells every bag?`, answer: round2(bags * price), money: true,
    hint: 'First find how many bags there are.', steps: [`${n(per * bags)} ÷ ${per} = ${bags} bags`, `${bags} × ${gbp(price)} = ${gbp(bags * price)}`] }; } },
  { id: 'y5.fuel', year: 5, min: 9, make: () => { const per100 = rand(5, 9); const km = rand(2, 9) * 50; return {
    text: `A car uses ${per100} litres of fuel to travel 100 km. How many litres does it use to travel ${km} km?`, answer: (per100 * km) / 100, unit: 'litres', decimals: true,
    hint: `How many lots of 100 km are in ${km} km?`, steps: [`${km} ÷ 100 = ${km / 100}`, `${km / 100} × ${per100} = ${(per100 * km) / 100} litres`] }; } },
  { id: 'y5.pages', year: 5, min: 9, make: ({ a }) => { const pages = pick([200, 240, 300, 320, 360]); const read1 = (pages * 3) / 5; const left1 = pages - read1; const read2 = left1 / 4; return {
    text: `${a}'s book has ${pages} pages. She reads 3/5 of it on Monday and 1/4 of what is left on Tuesday. How many pages does she still have to read?`, answer: left1 - read2, unit: 'pages',
    hint: 'Work out Monday first, then use what is left for Tuesday.', steps: [`Monday: 3/5 of ${pages} = ${read1}, so ${left1} left`, `Tuesday: 1/4 of ${left1} = ${read2}`, `${left1} - ${read2} = ${left1 - read2} pages`] }; } },
  // ---------- Year 6 ----------
  { id: 'y6.leaflets', year: 6, min: 1, make: () => { const boxes = rand(24, 48); const per = rand(105, 260); return {
    text: `A printer packs ${boxes} boxes with ${per} leaflets in each. How many leaflets is that altogether?`, answer: boxes * per, unit: 'leaflets',
    hint: 'Use long multiplication.', steps: [`${per} × ${boxes} = ${n(per * boxes)}`] }; } },
  { id: 'y6.coaches', year: 6, min: 1, make: () => { const seats = pick([45, 49, 53, 57]); const full = rand(3, 8); const people = seats * full + rand(1, seats - 1); return {
    text: `${n(people)} people are going on a school trip. Each coach has ${seats} seats. How many coaches are needed?`, answer: full + 1, unit: 'coaches',
    hint: 'Divide, then think about the people left over. They need a coach too.', steps: [`${people} ÷ ${seats} = ${full} remainder ${people - full * seats}`, `The people left over need one more coach, so ${full + 1}`] }; } },
  { id: 'y6.thaw', year: 6, min: 1, make: () => { const cold = rand(4, 18); const rise = cold + rand(2, 15); return {
    text: `At 6 am the temperature is -${cold}°C. By midday it has risen by ${rise} degrees. What is the temperature at midday?`, answer: rise - cold, unit: '°C',
    hint: 'Count up to 0 first, then carry on.', steps: [`From -${cold} to 0 uses ${cold} degrees`, `${rise} - ${cold} = ${rise - cold}°C`] }; } },
  { id: 'y6.sale', year: 6, min: 2, make: () => { const price = rand(6, 30) * 4; const pc = pick([10, 20, 25, 50]); const off = (price * pc) / 100; return {
    text: `A coat costs £${price}. In a sale it has ${pc}% off. What is the sale price?`, answer: round2(price - off), money: true,
    hint: 'Work out the discount first, then take it away.', steps: [`${pc}% of £${price} = ${gbp(off)}`, `£${price} - ${gbp(off)} = ${gbp(price - off)}`] }; } },
  { id: 'y6.pocket', year: 6, min: 2, make: ({ a }) => { const d = pick([5, 6, 8]); const top = rand(2, d - 2); const part = rand(4, 12); const total = d * part; return {
    text: `${a} has £${total}. She spends ${top}/${d} of it. How much money does she have left?`, answer: total - top * part, money: true,
    hint: `Find 1/${d} first.`, steps: [`1/${d} of £${total} = £${part}`, `${top}/${d} = £${top * part}`, `£${total} - £${top * part} = £${total - top * part}`] }; } },
  { id: 'y6.recipe', year: 6, min: 3, make: () => { const serves = pick([4, 6]); const each = pick([25, 30, 40, 50, 75]); const want = serves === 4 ? pick([6, 10, 14]) : pick([9, 15, 21]); return {
    text: `A recipe for ${serves} people uses ${serves * each} g of rice. How much rice is needed for ${want} people?`, answer: each * want, unit: 'g',
    hint: 'Find the amount for one person first.', steps: [`${serves * each} ÷ ${serves} = ${each} g each`, `${each} × ${want} = ${n(each * want)} g`] }; } },
  { id: 'y6.paint', year: 6, min: 3, make: () => { const r = rand(1, 3); const w = rand(r + 1, 6); const k = rand(2, 7); return {
    text: `Pink paint is made by mixing red and white in the ratio ${r} : ${w}. How many litres of white paint are needed to make ${(r + w) * k} litres of pink paint?`, answer: w * k, unit: 'litres',
    hint: 'How many equal parts are there altogether?', steps: [`${r} + ${w} = ${r + w} parts`, `${(r + w) * k} ÷ ${r + w} = ${k} litres in each part`, `${w} × ${k} = ${w * k} litres`] }; } },
  { id: 'y6.meangoals', year: 6, min: 3, make: () => { const mean = rand(6, 15); const d1 = rand(1, 4); const d2 = rand(1, 4); const s = shuffle([mean - d1, mean + d1, mean - d2, mean + d2, mean]); return {
    text: `A netball team scores ${s.slice(0, 4).join(', ')} and ${s[4]} goals in five matches. What is the mean number of goals?`, answer: mean, unit: 'goals',
    hint: 'Add all the scores, then divide by how many there are.', steps: [`${s.join(' + ')} = ${mean * 5}`, `${mean * 5} ÷ 5 = ${mean}`] }; } },
  { id: 'y6.fund', year: 6, min: 4, make: () => { const target = rand(4, 30) * 100; const pc = pick([15, 35, 45, 65]); const got = (target * pc) / 100; return {
    text: `A school wants to raise £${n(target)}. So far it has raised ${pc}% of the money. How much more does it need?`, answer: target - got, money: true,
    hint: 'Find 10% and 5%, or find the percentage still needed.', steps: [`${100 - pc}% is still needed`, `${100 - pc}% of £${n(target)} = £${n(target - got)}`] }; } },
  { id: 'y6.miles', year: 6, min: 4, make: () => { const k = rand(6, 30); return {
    text: `5 miles is about 8 km. A road sign says it is ${5 * k} miles to York. About how many kilometres is that?`, answer: 8 * k, unit: 'km',
    hint: `How many lots of 5 miles are in ${5 * k} miles?`, steps: [`${5 * k} ÷ 5 = ${k}`, `${k} × 8 = ${8 * k} km`] }; } },
  { id: 'y6.teams', year: 6, min: 4, make: () => { const size = rand(13, 27); const teams = rand(14, 36); return {
    text: `${n(size * teams)} runners enter a relay race in teams of ${size}. How many teams are there?`, answer: teams, unit: 'teams',
    hint: 'Use long division.', steps: [`${size * teams} ÷ ${size} = ${teams}`] }; } },
  { id: 'y6.sail', year: 6, min: 4, make: () => { const b = rand(2, 9) * 2; const h = rand(5, 15); return {
    text: `A sail is a triangle with a base of ${b} m and a height of ${h} m. What is its area?`, answer: (b * h) / 2, unit: 'm²',
    hint: 'Area of a triangle = base × height ÷ 2.', steps: [`${b} × ${h} = ${b * h}`, `${b * h} ÷ 2 = ${(b * h) / 2} m²`] }; } },
  { id: 'y6.shopping', year: 6, min: 5, make: ({ a }) => { const k = rand(3, 6); const p = rand(9, 29) * 5; const j = rand(2, 3); const q = rand(25, 39) * 5; const spent = k * p + j * q; return {
    text: `${a} buys ${k} muffins at ${pence(p)} each and ${j} smoothies at ${pence(q)} each. How much change does he get from £20?`, answer: (2000 - spent) / 100, money: true,
    hint: 'Find the total cost first.', steps: [`${k} × ${pence(p)} = ${pence(k * p)}`, `${j} × ${pence(q)} = ${pence(j * q)}`, `£20.00 - ${gbp(spent / 100)} = ${gbp((2000 - spent) / 100)}`] }; } },
  { id: 'y6.tank', year: 6, min: 5, make: () => { const l = rand(3, 8) * 10; const w = rand(2, 4) * 10; const h = rand(2, 5) * 10; return {
    text: `A fish tank is ${l} cm long, ${w} cm wide and ${h} cm tall. How many litres of water does it hold when full? (1 litre = 1,000 cm³)`, answer: (l * w * h) / 1000, unit: 'litres',
    hint: 'Find the volume in cm³, then divide by 1,000.', steps: [`${l} × ${w} × ${h} = ${n(l * w * h)} cm³`, `${n(l * w * h)} ÷ 1,000 = ${(l * w * h) / 1000} litres`] }; } },
  { id: 'y6.train', year: 6, min: 5, make: () => { const speed = rand(12, 24) * 5; const h = rand(2, 3); const k = h + rand(1, 3); return {
    text: `A train travels ${speed * h} km in ${h} hours at a steady speed. How far does it travel in ${k} hours?`, answer: speed * k, unit: 'km',
    hint: 'How far does it go in 1 hour?', steps: [`${speed * h} ÷ ${h} = ${speed} km in 1 hour`, `${speed} × ${k} = ${n(speed * k)} km`] }; } },
  { id: 'y6.ferry', year: 6, min: 5, make: () => { const start = rand(9 * 12, 19 * 12) * 5; const len = 60 * rand(1, 3) + pick([25, 35, 45, 55]); return {
    text: `A ferry leaves at ${hm(start)}. The crossing takes ${dur(len)}. What time does it arrive?`, choices: timeChoices(start + len), answer: hm(start + len),
    hint: 'Add the hours first, then the minutes.', steps: [`${hm(start)} + ${dur(len)} = ${hm(start + len)}`] }; } },
  { id: 'y6.pie', year: 6, min: 6, make: () => { const [x, y] = pick([[3, 4], [2, 5], [3, 5], [4, 5], [2, 7]]); const d = x * y; const left = d - x - y; return {
    text: `A family eats 1/${x} of a tray bake on Friday and 1/${y} of it on Saturday. What fraction is left?`, choices: choices(`${left}/${d}`, () => `${rand(1, d - 1)}/${d}`), answer: `${left}/${d}`,
    hint: `Change both fractions into ${d}ths.`, steps: [`1/${x} = ${y}/${d} and 1/${y} = ${x}/${d}`, `${d}/${d} - ${y}/${d} - ${x}/${d} = ${left}/${d}`] }; } },
  { id: 'y6.taxi', year: 6, min: 6, make: () => { const base = rand(2, 5); const per = rand(2, 4); const miles = rand(4, 15); return {
    text: `A taxi charges £${base} to start, then £${per} for each mile. A journey costs £${base + per * miles}. How many miles was it?`, answer: miles, unit: 'miles',
    hint: 'Take off the starting charge first.', steps: [`£${base + per * miles} - £${base} = £${per * miles}`, `${per * miles} ÷ ${per} = ${miles} miles`] }; } },
  { id: 'y6.secret', year: 6, min: 6, make: ({ a }) => { const k = rand(3, 9); const c = rand(5, 30); const x = rand(6, 25); return {
    text: `${a} thinks of a number. She multiplies it by ${k}, then adds ${c}. The answer is ${k * x + c}. What was the number?`, answer: x,
    hint: 'Work backwards and do the opposite of each step.', steps: [`${k * x + c} - ${c} = ${k * x}`, `${k * x} ÷ ${k} = ${x}`] }; } },
  { id: 'y6.original', year: 6, min: 7, make: () => { const full = rand(4, 24) * 5; const pc = pick([20, 40]); const sale = (full * (100 - pc)) / 100; return {
    text: `A game has ${pc}% off and now costs £${sale}. What did it cost before the sale?`, answer: full, money: true,
    hint: `£${sale} is ${100 - pc}% of the old price.`, steps: [`${100 - pc}% = £${sale}`, `20% = £${sale / ((100 - pc) / 20)}`, `100% = £${full}`] }; } },
  { id: 'y6.multipack', year: 6, min: 7, make: () => { const count = pick([12, 24]); const single = rand(9, 15) * 5; const pack = count * single - rand(4, 20) * 10; return {
    text: `One can of drink costs ${pence(single)}. A pack of ${count} cans costs ${gbp(pack / 100)}. How much do you save by buying the pack instead of ${count} single cans?`, answer: (count * single - pack) / 100, money: true,
    hint: `Work out the cost of ${count} single cans.`, steps: [`${count} × ${pence(single)} = ${gbp((count * single) / 100)}`, `${gbp((count * single) / 100)} - ${gbp(pack / 100)} = ${gbp((count * single - pack) / 100)}`] }; } },
  { id: 'y6.sharemore', year: 6, min: 8, make: ({ a, b }) => { const x = rand(2, 4); const y = x + rand(1, 3); const k = rand(3, 12); return {
    text: `${a} and ${b} share some money in the ratio ${x} : ${y}. ${b} gets £${(y - x) * k} more than ${a}. How much money do they share altogether?`, answer: (x + y) * k, money: true,
    hint: 'How many parts more does one get than the other?', steps: [`${y} - ${x} = ${y - x} parts = £${(y - x) * k}`, `1 part = £${k}`, `${x + y} parts = £${(x + y) * k}`] }; } },
  { id: 'y6.lasttest', year: 6, min: 8, make: ({ a }) => { const mean = rand(12, 17); const s = [mean - rand(1, 4), mean + rand(0, 2), mean - rand(0, 3)]; const last = mean * 4 - s[0] - s[1] - s[2]; return {
    text: `${a} scores ${s[0]}, ${s[1]} and ${s[2]} in three tests. After a fourth test, the mean score is ${mean}. What was the fourth score?`, answer: last, unit: 'marks',
    hint: 'What must all four scores add up to?', steps: [`4 × ${mean} = ${mean * 4}`, `${s.join(' + ')} = ${s[0] + s[1] + s[2]}`, `${mean * 4} - ${s[0] + s[1] + s[2]} = ${last}`] }; } },
  { id: 'y6.zoo', year: 6, min: 9, make: () => { const child = rand(9, 19) / 2; const ad = rand(2, 3); const kids = rand(2, 4); const parts = ad * 2 + kids; return {
    text: `At a zoo an adult ticket costs twice as much as a child ticket. ${ad} adult tickets and ${kids} child tickets cost ${gbp(parts * child)}. How much is one child ticket?`, answer: child, money: true,
    hint: 'Think of each adult ticket as 2 child tickets.', steps: [`${ad} adults cost the same as ${ad * 2} children, so ${parts} child tickets`, `${gbp(parts * child)} ÷ ${parts} = ${gbp(child)}`] }; } },
];

// Only years whose Maths is switched on (HIDDEN_YEARS in topics/index.js), so Year 2 appears with it.
export const WORD_YEARS = [...new Set(WORD_TEMPLATES.map((t) => t.year))].filter((y) => TOPIC_YEARS.includes(y)).sort();

// Pick a template for a level, avoiding ones used recently. Templates near the level are more likely.
export function wordProblem(year, level, recent = []) {
  const pool = WORD_TEMPLATES.filter((t) => t.year === year && t.min <= level + 0.5);
  const fresh = pool.filter((t) => !recent.includes(t.id));
  const list = fresh.length ? fresh : pool;
  const weighted = list.flatMap((t) => Array(Math.max(1, 4 - Math.floor(Math.abs(level - t.min) / 2))).fill(t));
  const t = pick(weighted);
  const [[a, pronoun], [b]] = shuffle(NAMES);
  const p = t.make({ a, b });
  p.text = matchPronouns(p.text, pronoun);
  p.hint = matchPronouns(p.hint, pronoun);
  const explanation = p.steps.join('. ').replace(/\.\./g, '.') + (p.steps[p.steps.length - 1].endsWith('.') ? '' : '.');
  const base = {
    id: `maths.word.${t.id}:${p.text.replace(/[^0-9.]+/g, '-').replace(/^-|-$/g, '')}`,
    templateId: t.id,
    topicId: `maths.word.y${year}`,
    prompt: p.text,
    hint: p.hint,
    explanation,
  };
  if (p.choices) return { ...base, type: 'choice', choices: p.choices, answer: p.answer, say: sayFractions(p.text) };
  const answerText = p.money ? gbp(p.answer) : `${n(p.answer)}${p.unit ? (p.unit.startsWith('°') ? p.unit : ` ${p.unit}`) : ''}`;
  return {
    ...base,
    type: 'number',
    say: sayFractions(p.money ? `${p.text} Give your answer in pounds.` : p.text),
    prompt: p.money ? `${p.text} (in pounds)` : p.text,
    answer: p.answer,
    answerText,
    decimals: Boolean(p.money || p.decimals) || !Number.isInteger(p.answer),
    negative: Boolean(p.negative) || p.answer < 0,
  };
}
