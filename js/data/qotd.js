// Question of the day answers: one per child per day. Kept on the device straight away (so it
// cannot be answered twice even when offline) and saved as a session (activity 'qotd', topic
// 'maths.qotd.YYYY-MM-DD') so other devices know too. No stars for now (Scott to decide later).
import { supabase } from '../supabase.js';
import { saveOrKeep } from './outbox.js';
import { localDay } from './progress.js';

const key = (childId, day) => `goshawk.qotd.${childId}.${day}`;

// { choice, correct } if this child has answered today's question, otherwise null.
export async function getQotdAnswer(childId, day = localDay()) {
  try {
    const kept = JSON.parse(localStorage.getItem(key(childId, day)) || 'null');
    if (kept) return kept;
  } catch { /* storage blocked */ }
  try {
    const { data, error } = await supabase.from('sessions').select('details')
      .eq('child_id', childId).eq('activity', 'qotd').eq('topic_id', `maths.qotd.${day}`).limit(1);
    if (error) throw error;
    if (data[0]) {
      const found = { choice: data[0].details.choice, correct: Boolean(data[0].details.correct) };
      try { localStorage.setItem(key(childId, day), JSON.stringify(found)); } catch { /* ignore */ }
      return found;
    }
  } catch { /* offline: go by what is on this device */ }
  return null;
}

export function saveQotdAnswer({ child, question, choice, correct, sessionId, startedAt }) {
  const day = localDay(startedAt);
  try { localStorage.setItem(key(child.id, day), JSON.stringify({ choice, correct })); } catch { /* ignore */ }
  const endedAt = new Date();
  return saveOrKeep({
    stars: { id: sessionId, amount: 0 },
    sessionId,
    childId: child.id,
    subject: 'maths',
    activity: 'qotd',
    topicId: `maths.qotd.${day}`,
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
