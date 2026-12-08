// TEMPORARY test questions for trying the engine. Replaced by real Maths content in Phase 5.
// Simple adding, using all three answer types. Bigger numbers at higher levels.

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function engineTestQuestion({ index, level }) {
  const max = Math.max(5, Math.round(level * 10));
  const a = rand(1, max);
  const b = rand(1, max);
  const sum = a + b;
  const topicId = 'maths.test.addition';
  const kind = ['number', 'choice', 'truefalse'][index % 3];
  const explanation = `${a} + ${b} = ${sum}. Start at ${a} and count on ${b}.`;

  if (kind === 'number') {
    return {
      id: `maths.test.add.number:${a}+${b}`, topicId, type: 'number', level,
      prompt: `${a} + ${b} = ?`, say: `What is ${a} plus ${b}?`, answer: sum,
      hint: 'Start with the bigger number and count on.', explanation,
    };
  }

  if (kind === 'choice') {
    const wrong = new Set();
    while (wrong.size < 3) {
      const w = sum + rand(-5, 5);
      if (w !== sum && w >= 0) wrong.add(w);
    }
    return {
      id: `maths.test.add.choice:${a}+${b}`, topicId, type: 'choice', level,
      prompt: `${a} + ${b} = ?`, say: `What is ${a} plus ${b}?`,
      choices: shuffle([sum, ...wrong].map(String)), answer: String(sum),
      hint: 'Add the ones first, then the tens.', explanation,
    };
  }

  const shown = Math.random() < 0.5 ? sum : sum + (Math.random() < 0.5 ? -1 : 1) * rand(1, 3);
  return {
    id: `maths.test.add.truefalse:${a}+${b}=${shown}`, topicId, type: 'truefalse', level,
    prompt: `${a} + ${b} = ${shown}`, say: `True or false: ${a} plus ${b} equals ${shown}`,
    answer: shown === sum,
    hint: 'Work out the answer yourself, then compare.', explanation,
  };
}
