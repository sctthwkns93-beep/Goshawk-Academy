// Feedback the app shows after answers and at the end of an activity.
// Encouraging only. Edit freely. Each line has a stable ID for recorded audio later.

export const PRAISE = [
  { id: 'fb.praise.01', text: 'Brilliant!' },
  { id: 'fb.praise.02', text: 'Well done!' },
  { id: 'fb.praise.03', text: 'Spot on!' },
  { id: 'fb.praise.04', text: 'Super!' },
  { id: 'fb.praise.05', text: 'You got it!' },
  { id: 'fb.praise.06', text: 'Fantastic!' },
];

export const SECOND_TRY = { id: 'fb.second_try', text: 'You got there that time. Next time, try for first go!' };
export const TRY_AGAIN = { id: 'fb.try_again', text: 'Not quite. Have another go.' };
export const ANSWER_IS = { id: 'fb.answer_is', text: 'The answer is' };
export const TIME_UP = { id: 'fb.time_up', text: "Time's up!" };

// End of activity, picked by score.
export const END_MESSAGES = [
  { min: 1, id: 'fb.end.top', text: 'Amazing work!' },
  { min: 0.8, id: 'fb.end.great', text: 'Great job!' },
  { min: 0.5, id: 'fb.end.good', text: 'Good effort!' },
  { min: 0, id: 'fb.end.keep', text: 'Keep practising, you are getting there!' },
];

// Lesson end screen titles (js/screens/lessons/lesson.js).
export const LESSON_END = {
  pass: { id: 'fb.lesson.pass', text: 'Lesson passed!' },
  passAgain: { id: 'fb.lesson.pass_again', text: 'Passed again, brilliant!' },
  close: { id: 'fb.lesson.close', text: 'So close! Have another go.' },
  notYet: { id: 'fb.lesson.not_yet', text: 'Not passed yet. Have another go!' },
};

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
