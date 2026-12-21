// Times tables racer: settings and questions (design in app/arcade-design.md, agreed 21 Dec 2026).
// Every child gets the same kind of race: 12 questions from the 2, 3, 4, 5 and 10 times tables,
// each answered by tapping 1 of 3 choices. A wrong tap makes the runner stumble.

export const RACER = {
  questions: 12,
  tables: [2, 3, 4, 5, 10],
  maxTimes: 12, // up to 12 x the table
  stumbleMs: 1500, // a wrong tap: the runner trips and the buttons rest for this long
  // Computer pupils who fill the lanes. pace: average seconds per question. They are drawn with
  // the same character parts as the children (js/world/character-parts.js).
  pupils: [
    { id: 'pupil_ava', name: 'Ava', pace: 2.7, look: { body: 1, eyes: 2, hair: [12, 3], outfit: [5, 2], acc: null } },
    { id: 'pupil_sam', name: 'Sam', pace: 3.6, look: { body: 4, eyes: 5, hair: [3, 1], outfit: [10, 4], acc: null } },
    { id: 'pupil_leo', name: 'Leo', pace: 4.8, look: { body: 2, eyes: 3, hair: [7, 6], outfit: [14, 1], acc: null } },
  ],
};

// The 12 questions for one race: no question twice, and never the same table three times in a row.
// rng: a function giving 0 to 1 (Math.random, or a fixed one for tests).
export function makeQuestions(rng = Math.random, count = RACER.questions) {
  const all = [];
  for (const a of RACER.tables) for (let b = 1; b <= RACER.maxTimes; b++) all.push({ a, b });
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 5000) {
    const q = all[Math.floor(rng() * all.length)];
    if (picked.some((p) => p.a === q.a && p.b === q.b)) continue;
    const n = picked.length;
    if (n >= 2 && picked[n - 1].a === q.a && picked[n - 2].a === q.a) continue;
    picked.push(q);
  }
  // Half the questions show the table second (7 x 5 as well as 5 x 7), as in the times tables check.
  return picked.map(({ a, b }, i) => {
    const flip = rng() < 0.5;
    const left = flip ? b : a;
    const right = flip ? a : b;
    return {
      id: `racer.q.${left}x${right}`, // stable id for a future audio file
      a: left,
      b: right,
      answer: a * b,
      text: `${left} × ${right}`,
      choices: choicesFor(a, b, rng),
      n: i + 1,
    };
  });
}

// The right answer plus 2 near misses that a child might really give: the next or last
// step of the same table, or a slip of one. Returned in a mixed order.
export function choicesFor(table, times, rng = Math.random) {
  const answer = table * times;
  const near = [
    table * (times + 1), table * (times - 1), answer + 1, answer - 1,
    answer + 2, answer - 2, (table + 1) * times, (table - 1) * times, answer + 10, answer - 10,
  ].filter((v) => v > 0 && v !== answer);
  const unique = [...new Set(near)];
  const wrong = [];
  while (wrong.length < 2 && unique.length) wrong.push(unique.splice(Math.floor(rng() * Math.min(4, unique.length)), 1)[0]);
  const list = [answer, ...wrong];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// When a computer pupil reaches each step: a list of 12 times in ms from the start.
// Each step takes their pace give or take 30 percent, so they never look robotic.
export function pupilSplits(pace, rng = Math.random, count = RACER.questions) {
  const out = [];
  let t = 0;
  for (let i = 0; i < count; i++) {
    t += pace * 1000 * (0.7 + rng() * 0.6);
    out.push(Math.round(t));
  }
  return out;
}

// How far along the track (0 to 1) a runner is at time t, from their list of step times.
export function progressAt(splits, t, count = RACER.questions) {
  if (!splits.length) return 0;
  let done = 0;
  while (done < splits.length && splits[done] <= t) done++;
  if (done >= count) return 1;
  const from = done ? splits[done - 1] : 0;
  const to = splits[done];
  if (to === undefined) return done / count;
  return (done + Math.min(1, (t - from) / Math.max(1, to - from))) / count;
}

// Race time as the children see it: "31.4 s".
export const timeText = (ms) => `${(Math.max(0, ms) / 1000).toFixed(1)} s`;
