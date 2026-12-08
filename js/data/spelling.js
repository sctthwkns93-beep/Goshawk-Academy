// Spelling progress for one child, worked out from the saved answers for each word.
// Each saved answer has k: 'copy' (Practise: look, cover, write) or 'recall' (Test and tricky words),
// c (right or not) and a (number of tries).
import { getAllTopicProgress } from './progress.js';
import { wordTopicId } from '../content/english/spelling-words.js';

const WAIT_MS = 4000;

// learnt: the latest recall was right first time.
// tricky: the latest miss (wrong, or needed a second try) has not been followed by a good recall.
export function wordStatus(row) {
  const recent = (row && row.recent) || []; // newest first
  const good = (r) => Boolean(r.c) && (r.a || 1) === 1;
  const recall = recent.find((r) => r.k === 'recall');
  const latest = recent.find((r) => !good(r) || r.k === 'recall');
  return {
    started: recent.length > 0,
    learnt: Boolean(recall && good(recall)),
    tricky: Boolean(latest && !good(latest)),
  };
}

// Sorts a word list into tricky, new (not learnt) and learnt. rows: Map from getAllTopicProgress.
export function groupWords(words, rows) {
  const groups = { tricky: [], fresh: [], learnt: [] };
  words.forEach((w) => {
    const s = wordStatus(rows.get(wordTopicId(w.word)));
    if (s.tricky) groups.tricky.push(w);
    else if (s.learnt) groups.learnt.push(w);
    else groups.fresh.push(w);
  });
  return groups;
}

// Every English topic row, or null if it cannot be loaded quickly (offline).
export async function loadSpellingRows(childId) {
  let timer;
  try {
    return await Promise.race([
      getAllTopicProgress(childId, 'english'),
      new Promise((resolve) => { timer = setTimeout(() => resolve(null), WAIT_MS); }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
