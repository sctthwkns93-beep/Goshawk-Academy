// Reading: pick a passage (story, information or poem), read it, answer 6 questions.
// The passage stays on screen. Each right answer earns 2 stars.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { STARS } from '../../data/rewards.js';
import { getReadingBests } from '../../data/reading.js';
import { PASSAGES, READING_YEARS, readingTopicId, readingQuestion } from '../../content/english/reading.js';

// Until the English lessons replace this screen (English progression Step 3), Reading here asks
// the first 6 questions of each passage, as before. The passages now have 10.
const SHOWN = 6;

function defaultYear(child) {
  if (READING_YEARS.includes(child.year_group)) return child.year_group;
  return READING_YEARS.reduce((b, y) => (Math.abs(y - child.year_group) < Math.abs(b - child.year_group) ? y : b), READING_YEARS[0]);
}

export function showReading(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shownYear = year || defaultYear(child);
  const reopen = () => showReading(child, { onBack, year: shownYear });
  const passages = PASSAGES.filter((p) => p.year === shownYear);
  const notes = new Map();
  let bests = null; // best score per passage, once loaded (for the new best bonus)

  const rows = passages.map((p) => {
    const note = el('span', { class: 'topic-next reading-best', hidden: true });
    const mark = el('span', { class: 'topic-mark' });
    notes.set(p.id, { note, mark });
    return el('button', { class: 'topic-row', onclick: () => start(p) },
      mark,
      el('span', { class: 'topic-name' }, p.title, el('span', { class: 'reading-type' }, p.typeName)),
      note);
  });

  const node = screen({ title: 'Reading', onBack },
    READING_YEARS.length > 1 ? el('div', { class: 'chip-row topics-years' }, ...READING_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shownYear),
      onclick: () => showReading(child, { onBack, year: y }),
    }, `Year ${y}`))) : null,
    el('div', { class: 'card' },
      el('p', { class: 'muted' }, 'Read the text, then answer 6 questions. You can look back at the text at any time.'),
      el('div', { class: 'topic-list' }, ...rows)));
  show(node);

  getReadingBests(child.id).then((best) => {
    if (!best || !document.body.contains(node)) return;
    bests = best;
    passages.forEach((p) => {
      const b = best.get(p.id);
      if (b === undefined) return;
      const { note, mark } = notes.get(p.id);
      note.textContent = `Best ${b} of ${SHOWN}`;
      note.hidden = false;
      if (b === SHOWN) { mark.replaceChildren(icon('check')); mark.parentNode.classList.add('topic-done'); }
    });
  });

  function start(p) {
    const topicId = readingTopicId(p.year);
    runActivity({
      child, subject: 'english', activity: 'english_reading', title: p.title, topicId,
      mode: 'practice', count: SHOWN, adaptive: false, level: 5, saveLevels: { [topicId]: 5 },
      perRight: STARS.readingPerRight,
      best: bests ? (bests.get(p.id) || 0) : undefined,
      details: { passage: p.id },
      nextQuestion: ({ index }) => readingQuestion(p, index),
      onExit: reopen,
    });
  }
}
