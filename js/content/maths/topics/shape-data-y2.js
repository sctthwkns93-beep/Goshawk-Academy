// Maths topics, Year 2: Shape and position, Data. make(level) works as in number-y2.js.
import { rand, pick, shuffle, band, choices } from './helpers.js';
import { flatShape, solidShape, foldShape, shapeRow, turnArrow, dataRows, blockGraph } from '../pictures.js';

const an = (name) => (/^[aeiou]/.test(name) ? `an ${name}` : `a ${name}`);

// ---------- 2D shapes ----------

// kind: the picture; name: what it is called; sides: 0 for a circle. The last two are not regular,
// so children learn that any shape with 6 sides is a hexagon.
const FLAT = [
  { kind: 'triangle', name: 'triangle', sides: 3 }, { kind: 'triangle2', name: 'triangle', sides: 3 }, { kind: 'triangle3', name: 'triangle', sides: 3 },
  { kind: 'square', name: 'square', sides: 4 }, { kind: 'rectangle', name: 'rectangle', sides: 4 }, { kind: 'rectangle2', name: 'rectangle', sides: 4 },
  { kind: 'pentagon', name: 'pentagon', sides: 5 }, { kind: 'hexagon', name: 'hexagon', sides: 6 }, { kind: 'octagon', name: 'octagon', sides: 8 }, { kind: 'circle', name: 'circle', sides: 0 },
  { kind: 'house', name: 'pentagon', sides: 5 }, { kind: 'lshape', name: 'hexagon', sides: 6 },
];
const FLAT_NAMES = ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'octagon', 'circle'];
const SIDES = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };

function shapes2d(level) {
  const s = pick(level <= 3.5 ? FLAT.slice(0, 6) : FLAT);
  const kind = pick(level <= 3.5 ? ['name', 'sides'] : ['name', 'name', 'sides', 'corners', 'which', 'fact']);
  if (kind === 'which' || kind === 'fact') {
    const name = pick(Object.keys(SIDES));
    if (kind === 'fact') {
      const corners = Math.random() < 0.5;
      return {
        idPart: `fact.${name}.${corners ? 'c' : 's'}`, type: 'number', prompt: `How many ${corners ? 'corners' : 'sides'} does ${an(name)} have?`, answer: SIDES[name],
        hint: `Draw ${an(name)} in the air and count.`, explanation: `${an(name).replace(/^a/, 'A')} has ${SIDES[name]} sides and ${SIDES[name]} corners.`,
      };
    }
    return {
      idPart: `which.${name}`, type: 'choice', prompt: `Which shape has ${SIDES[name]} sides?`,
      choices: choices(name, () => pick(FLAT_NAMES.filter((x) => SIDES[x] !== SIDES[name]))), answer: name,
      hint: 'Think of each shape and count its sides.', explanation: `${an(name).replace(/^a/, 'A')} has ${SIDES[name]} sides.`,
    };
  }
  if (kind === 'name' || !s.sides) {
    // A square is a special rectangle, so the two are never offered against each other for a square.
    const not = s.name === 'square' ? ['rectangle'] : [];
    return {
      idPart: `name.${s.kind}`, type: 'choice', picture: flatShape(s.kind), prompt: 'What shape is this?',
      choices: choices(s.name, () => pick(FLAT_NAMES.filter((x) => !not.includes(x)))), answer: s.name,
      hint: s.sides ? 'Count the sides.' : 'Does it have any straight sides?',
      explanation: s.sides ? `It has ${s.sides} straight sides, so it is ${an(s.name)}.` : 'It is round with no corners, so it is a circle.',
    };
  }
  const word = kind === 'corners' ? 'corners' : 'sides';
  return {
    idPart: `${kind}.${s.kind}`, type: 'number', picture: flatShape(s.kind), prompt: `How many ${word}?`, say: `How many ${word} does this shape have?`, answer: s.sides,
    hint: 'Start at the top. Count round once and stop where you started.', explanation: `It has ${s.sides} sides and ${s.sides} corners.`,
  };
}

// ---------- 3D shapes ----------

// Edges and corners are only asked for shapes with flat faces, where everyone agrees on the count.
const SOLID = [
  { name: 'cube', faces: 6, edges: 12, corners: 8, like: ['a dice', 'a square box'], face: 'squares' },
  { name: 'cuboid', faces: 6, edges: 12, corners: 8, like: ['a cereal box', 'a brick'], face: 'rectangles' },
  { name: 'pyramid', faces: 5, edges: 8, corners: 5, like: ['a roof with four sloping sides and a square bottom'] },
  { name: 'prism', faces: 5, edges: 9, corners: 6, like: ['a tent with triangle ends'] },
  { name: 'sphere', like: ['a football', 'a marble', 'an orange'] },
  { name: 'cylinder', like: ['a tin of beans', 'a drum'] },
  { name: 'cone', like: ['a party hat', 'an ice cream cornet'] },
];
const FULL = { prism: 'triangular prism' };
const full = (name) => FULL[name] || name;
const LOOK = {
  cube: 'All 6 faces are squares.', cuboid: 'It has 6 faces that are rectangles, like a box.', pyramid: 'It has a square at the bottom and 4 triangles that meet at a point.',
  prism: 'It has a triangle at each end.', sphere: 'It is round like a ball.', cylinder: 'It has a circle at each end, like a tin.', cone: 'It has a circle at the bottom and a point at the top.',
};

function shapes3d(level) {
  const kind = pick(level <= 3.5 ? ['name', 'like'] : ['name', 'name', 'like', 'count', 'count', 'face', 'roll']);
  const s = pick(SOLID);
  // A cube is a special cuboid, so a cuboid is not offered as a wrong answer for a cube.
  const others = (name) => SOLID.map((x) => x.name).filter((x) => x !== name && !(name === 'cube' && x === 'cuboid')).map(full);
  if (kind === 'name') {
    return {
      idPart: `name.${s.name}`, type: 'choice', picture: solidShape(s.name), prompt: 'What 3D shape is this?', choices: choices(full(s.name), () => pick(others(s.name))), answer: full(s.name),
      hint: 'Look at the faces. Are they flat or curved?', explanation: `${LOOK[s.name]} It is ${an(full(s.name))}.`,
    };
  }
  if (kind === 'like') {
    const thing = pick(s.like);
    return {
      idPart: `like.${thing.replace(/ /g, '-')}`, type: 'choice', prompt: `What 3D shape is ${thing}?`, choices: choices(full(s.name), () => pick(others(s.name))), answer: full(s.name),
      hint: 'Picture it in your hands. Is it round or does it have flat faces?', explanation: LOOK[s.name],
    };
  }
  if (kind === 'count') {
    const f = pick(SOLID.filter((x) => x.faces));
    const part = pick(level <= 6.5 ? ['faces', 'corners', 'corners', 'edges'] : ['faces', 'corners', 'edges']);
    return {
      idPart: `count.${f.name}.${part}`, type: 'number', picture: solidShape(f.name), prompt: `How many ${part}?`, say: `This is ${an(full(f.name))}. How many ${part} does it have?`, answer: f[part],
      hint: { faces: 'Faces are the flat parts. Do not forget the ones at the back.', edges: 'Edges are the lines where two faces meet. The dashed lines are at the back.', corners: 'Corners are the points where edges meet. Some are at the back.' }[part],
      explanation: `${an(full(f.name)).replace(/^a/, 'A')} has ${f.faces} faces, ${f.edges} edges and ${f.corners} corners.`,
    };
  }
  if (kind === 'face') {
    const [end, shape, name] = pick([['at each end of a cylinder', 'circle', 'cylinder'], ['at the bottom of a cone', 'circle', 'cone'], ['on every face of a cube', 'square', 'cube'], ['at each end of a triangular prism', 'triangle', 'prism']]);
    return {
      idPart: `face.${name}`, type: 'choice', prompt: `What shape is ${end}?`, choices: choices(shape, () => pick(['circle', 'square', 'triangle', 'hexagon'])), answer: shape,
      hint: 'If you drew round it, what shape would you get?', explanation: LOOK[name],
    };
  }
  const flat = Math.random() < 0.5;
  const answer = flat ? pick(['cube', 'cuboid', 'pyramid', 'prism']) : 'sphere';
  const wrong = flat ? ['sphere', 'cylinder', 'cone'] : ['cube', 'cuboid', 'pyramid', 'prism'];
  return {
    idPart: `roll.${answer}`, type: 'choice', prompt: flat ? 'Which shape has only flat faces?' : 'Which shape has no flat faces?',
    choices: choices(full(answer), () => full(pick(wrong))), answer: full(answer), hint: 'Think of a ball, a box and a tin.', explanation: LOOK[answer],
  };
}

// ---------- Lines of symmetry ----------

const MATCHING = ['heart', 'house', 'arrow', 'triangle', 'tree', 'kite', 'star', 'cup', 'crown', 'butterfly'];
const NOT_MATCHING = ['flag', 'boot', 'lshape', 'lightning', 'ramp', 'fish'];
const SAME = ['A', 'H', 'I', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y'];
const DIFFERENT = ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'];

function symmetry(level) {
  if (level > 3.5 && Math.random() < 0.2) {
    const yes = Math.random() < 0.6;
    const answer = pick(yes ? SAME : DIFFERENT);
    return {
      idPart: `letter.${answer}.${yes ? 'y' : 'n'}`, type: 'choice', prompt: yes ? 'Fold it down the middle. Which letter matches?' : 'Fold it down the middle. Which letter does not match?',
      choices: choices(answer, () => pick(yes ? DIFFERENT : SAME)), answer, hint: 'Are the left side and the right side the same?',
      explanation: yes ? `The two sides of ${answer} match, so it has a line of symmetry down the middle.` : `The two sides of ${answer} do not match.`,
    };
  }
  const how = pick(['yes', 'yes', 'off', 'odd']); // off: the line is in the wrong place; odd: the shape has no matching halves
  const shape = pick(how === 'odd' ? NOT_MATCHING : MATCHING);
  return {
    idPart: `fold.${shape}.${how}`, type: 'truefalse', picture: foldShape(shape, how === 'off'), prompt: 'The dashed line is a line of symmetry.', answer: how === 'yes',
    hint: 'Think of folding along the line. Would the two sides match?',
    explanation: how === 'yes' ? 'The two sides match when you fold along the line.' : how === 'off' ? 'The line is not in the middle, so the two sides do not match.' : 'The two sides are different, so they do not match.',
  };
}

// ---------- Patterns and turns ----------

const ROW = ['circle', 'square', 'triangle', 'star', 'heart'];
const WAYS = ['up', 'right', 'down', 'left'];
const TURNS = { 1: 'quarter', 2: 'half', 3: 'three-quarter' };

function patternsTurns(level) {
  const kind = pick(level <= 3.5 ? ['next'] : ['next', 'next', 'turn', 'turn', 'turn', 'fact']);
  if (kind === 'next') {
    const [a, b, c] = shuffle(ROW);
    const unit = pick(level <= 3.5 ? [[a, b]] : [[a, b, c], [a, a, b], [a, b, b]]);
    // At least two whole repeats are always shown before the gap.
    const shown = unit.length * 2 + rand(0, unit.length === 2 ? 2 : 1);
    const row = [...Array(shown).keys()].map((i) => unit[i % unit.length]);
    const answer = unit[shown % unit.length];
    return {
      idPart: `next.${unit.join('-')}.${shown}`, type: 'choice', picture: shapeRow(row), prompt: 'What comes next?', say: 'Look at the pattern. What comes next?',
      choices: choices(answer, () => pick(ROW)), answer, hint: 'Say the pattern out loud. Which part repeats?', explanation: `The pattern is ${unit.join(', ')}, again and again. Next is ${answer}.`,
    };
  }
  if (kind === 'fact') {
    const [id, prompt, answer, explanation] = pick([
      ['quarters.whole', 'How many quarter turns make a whole turn?', 4, '4 quarter turns make a whole turn.'],
      ['quarters.half', 'How many quarter turns make a half turn?', 2, '2 quarter turns make a half turn.'],
      ['right.half', 'How many right angles are in a half turn?', 2, 'A quarter turn is 1 right angle, so a half turn is 2.'],
      ['right.whole', 'How many right angles are in a whole turn?', 4, 'A quarter turn is 1 right angle, so a whole turn is 4.'],
    ]);
    return { idPart: `fact.${id}`, type: 'number', prompt, answer, hint: 'A quarter turn is one right angle.', explanation };
  }
  const from = rand(0, 3);
  const by = pick(level <= 6.5 ? [1, 1, 2, 3] : [1, 2, 3]);
  const clockwise = Math.random() < 0.6;
  const to = (from + (clockwise ? by : 4 - by)) % 4;
  const way = clockwise ? 'clockwise' : 'anticlockwise';
  const words = by === 2 ? 'half turn' : `${TURNS[by]} turn ${way}`;
  return {
    idPart: `turn.${from}.${by}.${by === 2 ? 'h' : clockwise ? 'c' : 'a'}`, type: 'choice', picture: turnArrow(from), prompt: `The arrow makes a ${words}. Where does it point?`,
    choices: WAYS, answer: WAYS[to], hint: by === 2 ? 'A half turn makes it point the opposite way.' : `${clockwise ? 'Clockwise is the way clock hands go.' : 'Anticlockwise is the opposite way to clock hands.'} Turn your hand to try it.`,
    explanation: `It starts pointing ${WAYS[from]}. After a ${words} it points ${WAYS[to]}.`,
  };
}

// ---------- Data ----------

const TOPICS = [
  ['pets', ['cats', 'dogs', 'fish', 'rabbits']], ['fruit', ['apples', 'pears', 'plums', 'grapes']], ['colours', ['red', 'blue', 'green', 'pink']],
  ['ice cream', ['mint', 'lemon', 'cherry', 'vanilla']], ['sports', ['tennis', 'rugby', 'judo', 'football']],
];

// One question about a chart. values() makes one row's number; picture(names, list) draws it.
function askData(id, count, values, picture, hint) {
  const [about, all] = pick(TOPICS);
  const names = shuffle(all).slice(0, count);
  let list;
  do { list = names.map(values); } while (new Set(list).size !== list.length); // all different, so "most" is clear
  const i = rand(0, count - 1);
  let j; do { j = rand(0, count - 1); } while (j === i);
  const [big, small] = list[i] > list[j] ? [i, j] : [j, i];
  const base = { picture: picture(names, list, about) };
  const code = `${about.replace(' ', '-')}.${names.map((x, k) => `${x}${list[k]}`).join('.')}`;
  const intro = `This shows favourite ${about}. `;
  const q = (kind, rest) => ({ idPart: `${id}.${kind}.${code}.${i}${j}`, ...base, ...rest, say: intro + (rest.say || rest.prompt) });
  const kind = pick(['read', 'read', 'more', 'both', 'most']);
  if (kind === 'read') return q(kind, { type: 'number', prompt: `How many chose ${names[i]}?`, answer: list[i], hint, explanation: `${list[i]} children chose ${names[i]}.` });
  if (kind === 'more') return q(kind, { type: 'number', prompt: `How many more ${names[big]} than ${names[small]}?`, say: `How many more children chose ${names[big]} than ${names[small]}?`, answer: list[big] - list[small], hint: 'Find both numbers. Then take the smaller one away.', explanation: `${list[big]} - ${list[small]} = ${list[big] - list[small]}.` });
  if (kind === 'both') return q(kind, { type: 'number', prompt: `How many ${names[i]} and ${names[j]}?`, say: `How many children chose ${names[i]} or ${names[j]} altogether?`, answer: list[i] + list[j], hint: 'Find both numbers. Then add them.', explanation: `${list[i]} + ${list[j]} = ${list[i] + list[j]}.` });
  const most = Math.random() < 0.6;
  const at = list.indexOf(most ? Math.max(...list) : Math.min(...list));
  return q(most ? 'most' : 'least', { type: 'choice', prompt: `Which has the ${most ? 'most' : 'fewest'}?`, say: `Which did the ${most ? 'most' : 'fewest'} children choose?`, choices: shuffle(names), answer: names[at], hint, explanation: `${list[at]} children chose ${names[at]}. That is the ${most ? 'most' : 'fewest'}.` });
}

function tallies(level) {
  const top = band(level, 6, 14, 20);
  const style = level <= 3.5 || Math.random() < 0.7 ? 'tally' : 'number';
  return askData(style, band(level, 3, 4, 4), () => rand(2, top), (names, list) => dataRows(style, names, list),
    style === 'tally' ? 'A bundle with a line across is 5. Count the 5s first.' : 'Find the name. Then read the number next to it.');
}

function pictograms(level) {
  if (Math.random() < 0.4) {
    return askData('block', band(level, 3, 4, 4), () => rand(1, 6), (names, list) => blockGraph(names, list), 'Each block is 1 child. Count the blocks.');
  }
  const each = pick(level <= 3.5 ? [1, 2] : [2, 2, 5, 10]);
  // Half a picture is used for 2s (half of 2 is 1) and 10s (half of 10 is 5).
  const halves = level > 3.5 && each !== 5 && each !== 1;
  const value = () => rand(1, each === 10 ? 4 : 5) * each + (halves && Math.random() < 0.3 ? each / 2 : 0);
  return askData(`picto${each}`, band(level, 3, 4, 4), value, (names, list) => dataRows('picture', names, list, each),
    each === 1 ? 'Each circle is 1 child.' : `Each circle is ${each} children. Count in ${each}s.${halves ? ` Half a circle is ${each / 2}.` : ''}`);
}

// ---------- The topic list ----------

export const SHAPE_DATA_Y2_TOPICS = [
  { key: 'y2.shapes2d', year: 2, area: 'shape', name: '2D shapes', make: shapes2d },
  { key: 'y2.shapes3d', year: 2, area: 'shape', name: '3D shapes', make: shapes3d },
  { key: 'y2.symmetry', year: 2, area: 'shape', name: 'Lines of symmetry', make: symmetry },
  { key: 'y2.turns', year: 2, area: 'shape', name: 'Patterns and turns', make: patternsTurns },
  { key: 'y2.tally', year: 2, area: 'data', name: 'Tally charts and tables', make: tallies },
  { key: 'y2.pictograms', year: 2, area: 'data', name: 'Pictograms and block graphs', make: pictograms },
];
