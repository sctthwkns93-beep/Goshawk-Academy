// Quick-fire start screen: choose the level and type, see your best, then beat the clock.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { EXPECTED_LEVEL } from '../../engine/adaptive.js';
import { QUICKFIRE_TYPES, quickfireQuestion } from '../../content/maths/quickfire.js';
import { getBestScore } from '../../data/progress.js';

export const ROUND_SECONDS = 60;

const LEVELS = [
  { key: 'auto', name: 'Just right for me' },
  { key: 'y2', name: 'Year 2', year: 2 },
  { key: 'y3', name: 'Year 3', year: 3 },
  { key: 'y4', name: 'Year 4', year: 4 },
  { key: 'y5', name: 'Year 5', year: 5 },
  { key: 'y6', name: 'Year 6', year: 6 },
];

// Remember the last choices on this device, per child.
function remembered(childId) {
  try { return JSON.parse(localStorage.getItem(`goshawk.quickfire.${childId}`)) || {}; } catch { return {}; }
}
function remember(childId, choice) {
  try { localStorage.setItem(`goshawk.quickfire.${childId}`, JSON.stringify(choice)); } catch { /* not important */ }
}

export function showQuickfireSetup(child, { onBack }) {
  applyTheme(child.theme);
  const saved = remembered(child.id);
  const choice = {
    level: LEVELS.some((l) => l.key === saved.level) ? saved.level : 'auto',
    type: QUICKFIRE_TYPES.some((t) => t.key === saved.type) ? saved.type : 'mixed',
  };
  const reopen = () => showQuickfireSetup(child, { onBack });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  const chips = (list, key) => el('div', { class: 'chip-row' }, ...list.map((item) => el('button', {
    class: 'chip', 'aria-pressed': String(choice[key] === item.key),
    onclick: (e) => {
      choice[key] = item.key;
      e.currentTarget.parentNode.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      loadBest();
    },
  }, item.name)));

  async function loadBest() {
    const want = `${choice.level}.${choice.type}`;
    bestNote.replaceChildren();
    best = null;
    const score = await getBestScore({ childId: child.id, activity: 'quickfire', topicId: `maths.quickfire.${choice.type}`, setting: choice.level });
    if (want !== `${choice.level}.${choice.type}`) return; // Choice changed while loading.
    best = score;
    if (score) bestNote.replaceChildren(icon('star'), `Your best: ${score}`);
    else if (score === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  }

  function start() {
    remember(child.id, choice);
    const level = LEVELS.find((l) => l.key === choice.level);
    const fixed = Boolean(level.year);
    runActivity({
      child,
      subject: 'maths',
      activity: 'quickfire',
      topicId: `maths.quickfire.${choice.type}`,
      mode: 'quickfire',
      roundSeconds: ROUND_SECONDS,
      adaptive: !fixed,
      level: fixed ? EXPECTED_LEVEL[level.year] : undefined,
      best: typeof best === 'number' ? best : undefined,
      details: { setting: choice.level, qtype: choice.type },
      nextQuestion: ({ level: lvl }) => quickfireQuestion(choice.type, lvl, level.year || child.year_group),
      onExit: reopen,
    });
  }

  show(screen({ title: 'Quick-fire', onBack },
    el('div', { class: 'card qf-card' },
      el('p', { class: 'lead centre-text' }, `How many can you get right in ${ROUND_SECONDS} seconds?`),
      el('h2', {}, 'Level'),
      chips(LEVELS, 'level'),
      el('h2', {}, 'Questions'),
      chips(QUICKFIRE_TYPES, 'type'),
      bestNote,
      el('button', { class: 'btn btn-wide btn-big', onclick: start }, icon('bolt'), el('span', {}, 'Start')))));

  loadBest();
}
