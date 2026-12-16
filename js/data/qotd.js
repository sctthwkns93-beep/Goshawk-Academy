// Question of the day answers: one per child per day. Kept on the device straight away (so it
// cannot be answered twice even when offline) and saved as a session (activity 'qotd', topic
// 'maths.qotd.YYYY-MM-DD') so other devices know too. No stars for now (Scott to decide later).
// Science and English have their own daily questions: activity 'science_qotd' or 'english_qotd',
// topic 'science.qotd.YYYY-MM-DD' or 'english.qotd.YYYY-MM-DD'.
import { supabase } from '../supabase.js';
import { saveOrKeep } from './outbox.js';
import { localDay } from './progress.js';

// Maths keeps its original names so answers saved before Science was added still count.
const key = (childId, day, subject) => (subject === 'maths' ? `goshawk.qotd.${childId}.${day}` : `goshawk.qotd.${subject}.${childId}.${day}`);
const activityFor = (subject) => (subject === 'maths' ? 'qotd' : `${subject}_qotd`);

// { choice, correct } if this child has answered today's question, otherwise null.
export async function getQotdAnswer(childId, day = localDay(), subject = 'maths') {
  try {
    const kept = JSON.parse(localStorage.getItem(key(childId, day, subject)) || 'null');
    if (kept) return kept;
  } catch { /* storage blocked */ }
  try {
    const { data, error } = await supabase.from('sessions').select('details')
      .eq('child_id', childId).eq('activity', activityFor(subject)).eq('topic_id', `${subject}.qotd.${day}`).limit(1);
    if (error) throw error;
    if (data[0]) {
      const found = { choice: data[0].details.choice, correct: Boolean(data[0].details.correct) };
      try { localStorage.setItem(key(childId, day, subject), JSON.stringify(found)); } catch { /* ignore */ }
      return found;
    }
  } catch { /* offline: go by what is on this device */ }
  return null;
}

export function saveQotdAnswer({ child, question, choice, correct, sessionId, startedAt, subject = 'maths' }) {
  const day = localDay(startedAt);
  try { localStorage.setItem(key(child.id, day, subject), JSON.stringify({ choice, correct })); } catch { /* ignore */ }
  const endedAt = new Date();
  return saveOrKeep({
    stars: { id: sessionId, amount: 0 },
    sessionId,
    childId: child.id,
    subject,
    activity: activityFor(subject),
    topicId: `${subject}.qotd.${day}`,
    mode: 'qotd',
    finished: true,
    startedAt: startedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
    day,
    results: [],
    levels: {},
    details: { question: question.id, choice, correct },
  });
}
