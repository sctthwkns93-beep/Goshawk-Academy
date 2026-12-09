// The shared question format. Every subject builds questions in this shape, and the engine
// (js/engine/runner.js) shows them, checks answers and records results.
//
// {
//   id:          stable ID, used for progress and to match a recorded audio file later.
//                Hand-written questions: fixed IDs such as 'science.y4.sound.q012'.
//                Generated questions: a template ID plus the numbers, such as 'maths.add.2d:34+18'.
//   topicId:     topic the question belongs to, such as 'maths.y4.addition'
//   type:        'choice' (tap one of 2 to 4 buttons), 'number' (on-screen number pad),
//                or 'truefalse'
//   prompt:      text shown to the child
//   picture:     optional SVG markup drawn above the prompt (fraction bars, clocks, shapes, charts)
//   say:         optional words to read aloud if they differ from the prompt (for example
//                '7 times 8' instead of '7 x 8')
//   choices:     for 'choice': array of strings
//   answer:      the right answer: a string for 'choice', a number for 'number', true or false
//   answerText:  optional way to show the answer (for example '£2.50')
//   decimals:    for 'number': true to show a decimal point key
//   negative:    for 'number': true to show a minus key
//   hint:        optional hint shown after a first wrong try in practice
//   explanation: optional worked explanation shown after the final wrong try
//   level:       difficulty level the question was made for (1 to 10)
// }

// Is the child's answer right?
export function isCorrect(question, value) {
  if (question.type === 'number') {
    if (value === '' || value === '-' || value === '.') return false;
    return Math.abs(Number(value) - Number(question.answer)) < 1e-9;
  }
  if (question.type === 'truefalse') return value === question.answer;
  // Choices must match exactly, because some choices differ only by a capital letter.
  if (question.type === 'choice') return String(value).trim() === String(question.answer).trim();
  return String(value).trim().toLowerCase() === String(question.answer).trim().toLowerCase();
}

// How to show the right answer to the child.
export function answerText(question) {
  if (question.answerText) return question.answerText;
  if (question.type === 'truefalse') return question.answer ? 'True' : 'False';
  return String(question.answer);
}
