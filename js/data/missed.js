// Questions missed in a lesson that was not passed. The next go at that lesson starts with them
// (Scott, 21 Dec 2026). Kept on this device only. Spelling and Reading lessons do not need this: they
// ask the same words or passage questions every time.
// At most MAX are brought back, so most of a new go is still fresh and a pass still means the topic
// is secure.
const MAX = 4;
const key = (childId, topicId) => `goshawk.missed.${childId}.${topicId}`;

export function missedQuestions(childId, topicId) {
  try {
    const list = JSON.parse(localStorage.getItem(key(childId, topicId)) || '[]');
    return Array.isArray(list) ? list.slice(0, MAX) : [];
  } catch { return []; }
}

// questions: the question objects missed this time. An empty list clears what was kept.
export function keepMissed(childId, topicId, questions) {
  try {
    if (questions.length) localStorage.setItem(key(childId, topicId), JSON.stringify(questions.slice(0, MAX)));
    else localStorage.removeItem(key(childId, topicId));
  } catch { /* storage full or blocked: the next go is simply all new questions */ }
}

// Used by "Reset progress".
export function forgetMissed(childId) {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(`goshawk.missed.${childId}.`)).forEach((k) => localStorage.removeItem(k));
  } catch { /* nothing stored */ }
}
