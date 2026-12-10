// Science quick-fire: how many can you get right in 60 seconds? Mixed or one unit, no picture questions.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { unitsFor, TOPICS, TOPIC_YEARS, topicQuestion } from '../../content/science/topics.js';
import { defaultYear } from './topics.js';
import { getBestScore } from '../../data/progress.js';

const ROUND_SECONDS = 60;
// Mixed, then the units that have topics in the chosen year.
const typesFor = (year) => [{ key: 'mixed', name: 'Mixed' }, ...unitsFor(year).map((u) => ({ key: u.key, name: u.short }))];
const key = (id) => `goshawk.sciencequickfire.${id}`;

function remembered(id) {
  try { return JSON.parse(localStorage.getItem(key(id))) || {}; } catch { return {}; }
}

export function showScienceQuickfire(child, { onBack }) {
  applyTheme(child.theme);
  const saved = remembered(child.id);
  const year = TOPIC_YEARS.includes(saved.year) ? saved.year : defaultYear(child);
  const TYPES = typesFor(year);
  const choice = { year, type: TYPES.some((t) => t.key === saved.type) ? saved.type : 'mixed' };
  const remember = () => { try { localStorage.setItem(key(child.id), JSON.stringify(choice)); } catch { /* not important */ } };
  const reopen = () => showScienceQuickfire(child, { onBack });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  const chips = (list, field, name) => el('div', { class: 'chip-row' }, ...list.map((item) => el('button', {
    class: 'chip', 'aria-pressed': String(choice[field] === item.key),
    onclick: (e) => {
      choice[field] = item.key;
      // A different year has different units, so draw the page again.
      if (field === 'year') { remember(); reopen(); return; }
      e.currentTarget.parentNode.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      loadBest();
    },
  }, name(item))));

  async function loadBest() {
    const want = `${choice.year}.${choice.type}`;
    bestNote.replaceChildren();
    best = null;
    const score = await getBestScore({ childId: child.id, activity: 'science_quickfire', topicId: `science.quickfire.${choice.type}`, setting: `y${choice.year}` });
    if (want !== `${choice.year}.${choice.type}`) return;
    best = score;
    if (score) bestNote.replaceChildren(icon('star'), `Your best: ${score}`);
    else if (score === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  }

  function start() {
    remember();
    const topics = TOPICS.filter((t) => t.year === choice.year && (choice.type === 'mixed' || t.area === choice.type));
    const topicId = `science.quickfire.${choice.type}`;
    const seen = new Map(topics.map((t) => [t.id, new Set()]));
    let last = null;
    runActivity({
      child, subject: 'science', activity: 'science_quickfire', topicId,
      mode: 'quickfire', roundSeconds: ROUND_SECONDS, adaptive: false, level: 4,
      best: typeof best === 'number' ? best : undefined,
      details: { setting: `y${choice.year}`, qtype: choice.type },
      nextQuestion: () => {
        // A different topic each time where possible (a unit may have only one topic), middle difficulty, choices only.
        const others = topics.filter((t) => t !== last);
        const options = others.length ? others : topics;
        const t = options[Math.floor(Math.random() * options.length)];
        last = t;
        const s = seen.get(t.id);
        if (s.size >= t.lines.length) s.clear();
        return { ...topicQuestion(t, 4, s, { noPictures: true }), topicId };
      },
      onExit: reopen,
    });
  }

  show(screen({ title: 'Quick-fire', onBack },
    el('div', { class: 'card qf-card' },
      el('p', { class: 'lead centre-text' }, `How many can you get right in ${ROUND_SECONDS} seconds?`),
      TOPIC_YEARS.length > 1 ? el('h2', {}, 'Year') : null,
      TOPIC_YEARS.length > 1 ? chips(TOPIC_YEARS.map((y) => ({ key: y })), 'year', (i) => `Year ${i.key}`) : null,
      el('h2', {}, 'Questions'),
      chips(TYPES, 'type', (i) => i.name),
      bestNote,
      el('button', { class: 'btn btn-wide btn-big', onclick: start }, icon('bolt'), el('span', {}, 'Start')))));
  loadBest();
}
