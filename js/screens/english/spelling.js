// Spelling: pick a word list, then Practise (look, cover, write), Spelling test, or My tricky words.
import { el, show, screen, message } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { canSpeak } from '../../engine/voice.js';
import { getBestScore } from '../../data/progress.js';
import { loadSpellingRows, groupWords } from '../../data/spelling.js';
import { SPELLING_LISTS, defaultList, findList, wordTopicId, gapSentence } from '../../content/english/spelling-words.js';
import { shuffle } from '../../content/maths/games.js';

const ROUND = 10;
const listKey = (child) => `goshawk.spellinglist.${child.id}`;

function savedList(child) {
  try { return localStorage.getItem(listKey(child)) || defaultList(child.year_group); } catch { return defaultList(child.year_group); }
}
function rememberList(child, key) {
  try { localStorage.setItem(listKey(child), key); } catch { /* not important */ }
}

// Which words go in a round. mode: 'practice', 'test' or 'tricky'.
export function pickWords(mode, groups, count = ROUND) {
  const tricky = shuffle([...groups.tricky]);
  const fresh = shuffle([...groups.fresh]);
  const learnt = shuffle([...groups.learnt]);
  if (mode === 'tricky') return tricky.slice(0, count);
  // Practise: tricky words first, then new ones. Test: words not yet learnt first.
  const order = mode === 'practice' ? [...tricky, ...fresh, ...learnt] : [...shuffle([...tricky, ...fresh]), ...learnt];
  return shuffle(order.slice(0, count));
}

function question(w, mode) {
  const gap = gapSentence(w);
  const base = {
    id: `english.spelling.${mode}.${w.word.toLowerCase()}`,
    topicId: wordTopicId(w.word),
    type: 'spell',
    prompt: gap,
    say: `${w.word}. ${w.sentence} The word is ${w.word}.`,
    answer: w.word,
    kind: mode === 'practice' ? 'copy' : 'recall',
    level: 1,
  };
  if (mode === 'practice') return { ...base, look: w.word, lookSentence: w.sentence };
  return {
    ...base,
    alwaysSay: true,
    hint: `Listen again. The word has ${w.word.length} letters and starts with "${w.word[0]}".`,
    explanation: 'Look carefully at each part of the word, then try it again next time.',
  };
}

// End of the spelling test: every word, right or wrong.
function review(results) {
  const missed = results.filter((r) => !r.correct);
  return el('div', { class: 'card review-card' },
    el('h2', {}, missed.length ? 'Your words' : 'Every word right. Brilliant!'),
    el('ol', { class: 'review-list' }, ...results.map((r) => el('li', { class: r.correct ? 'review-ok' : 'review-wrong' },
      icon(r.correct ? 'check' : 'cross'),
      el('span', { class: 'review-q' }, r.answer),
      el('span', { class: 'review-a' }, r.correct ? '' : `you wrote ${r.given || 'nothing'}`)))));
}

const TITLES = { practice: 'Practise', test: 'Spelling test', tricky: 'My tricky words' };

async function start(child, listId, mode, back) {
  applyTheme(child.theme);
  let left = false;
  const loading = screen({ title: TITLES[mode], onBack: () => { left = true; back(); } },
    el('p', { class: 'bar-note centre-text' }, 'Getting ready'));
  show(loading);

  const [rows, best] = await Promise.all([
    loadSpellingRows(child.id),
    mode === 'test' ? getBestScore({ childId: child.id, activity: 'english_spelling_test', topicId: `english.spelling.${listId}` }) : null,
  ]);
  if (left || !document.body.contains(loading)) return;

  // Offline: any words from the list.
  const list = findList(listId);
  const groups = groupWords(list.words, rows || new Map());
  const words = pickWords(mode, groups);
  if (!words.length) { back(); return; }

  runActivity({
    child,
    subject: 'english',
    activity: `english_spelling_${mode}`,
    title: TITLES[mode],
    topicId: `english.spelling.${listId}`,
    mode: 'practice',
    count: words.length,
    adaptive: false,
    level: 1,
    silent: mode === 'test',
    speaker: true,
    pauseSeconds: 1,
    review: mode === 'test',
    reviewCard: review,
    perfectBonus: mode === 'test' && words.length === ROUND,
    best: mode === 'test' && best !== null ? best : undefined,
    details: { list: listId },
    nextQuestion: ({ index }) => question(words[index], mode),
    playAgain: () => start(child, listId, mode, back),
    onExit: back,
  });
}

export function showSpelling(child, { onBack }) {
  applyTheme(child.theme);
  const listId = savedList(child);
  const reopen = () => showSpelling(child, { onBack });
  const summary = el('p', { class: 'bar-note centre-text' }, 'Loading your words');
  const trickyAbout = el('span', { class: 'activity-about' }, 'Loading');
  let trickyCount = 0;
  const speech = canSpeak();

  const tile = (name, about, iconName, open) => el('button', {
    class: `activity-tile${open ? '' : ' activity-soon'}`,
    onclick: open || undefined,
    'aria-disabled': open ? null : 'true',
  },
    el('span', { class: 'activity-icon subject-english' }, icon(iconName)),
    el('span', { class: 'activity-name' }, name),
    typeof about === 'string' ? el('span', { class: 'activity-about' }, about) : about);

  const trickyTile = tile('My tricky words', trickyAbout, 'star',
    speech ? () => { if (trickyCount) start(child, listId, 'tricky', reopen); } : null);

  const node = screen({ title: 'Spelling', onBack },
    el('div', { class: 'chip-row' }, ...SPELLING_LISTS.map((l) => el('button', {
      class: 'chip', 'aria-pressed': String(l.key === listId),
      onclick: () => { if (l.key !== listId) { rememberList(child, l.key); reopen(); } },
    }, l.name))),
    summary,
    speech ? null : message('This device cannot read words aloud, so only Practise is available.'),
    el('div', { class: 'activity-grid' },
      tile('Practise', 'Look, cover, write', 'book', () => start(child, listId, 'practice', reopen)),
      tile('Spelling test', speech ? '10 words, turn sound up' : 'Needs a voice', 'target', speech ? () => start(child, listId, 'test', reopen) : null),
      trickyTile));
  show(node);

  loadSpellingRows(child.id).then((rows) => {
    if (!document.body.contains(node)) return;
    const list = findList(listId);
    if (!rows) {
      summary.textContent = 'Your word progress will show when you are back online.';
      trickyAbout.textContent = 'Needs the internet';
      trickyTile.classList.add('activity-soon');
      return;
    }
    const groups = groupWords(list.words, rows);
    trickyCount = groups.tricky.length;
    summary.textContent = `You have learnt ${groups.learnt.length} of ${list.words.length} words.`;
    trickyAbout.textContent = trickyCount ? `${trickyCount} to try again` : 'None right now';
    trickyTile.classList.toggle('activity-soon', !trickyCount || !speech);
  });
}
