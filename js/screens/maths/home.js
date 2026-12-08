// Maths home page: one big tile per activity. Activities still to come are shown greyed out.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showQuickfireSetup } from './quickfire.js';
import { showTimesTables } from './mtc.js';
import { showTopics } from './topics.js';
import { showWordProblems } from './word.js';
import { showGames } from './games/index.js';

export function showMathsHome(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showMathsHome(child, { onBack });

  const activities = [
    { key: 'quickfire', name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showQuickfireSetup(child, { onBack: reopen }) },
    { key: 'mtc', name: 'Times tables', about: 'Check and practise', icon: 'target', open: () => showTimesTables(child, { onBack: reopen }) },
    { key: 'practice', name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showTopics(child, { onBack: reopen }) },
    { key: 'word', name: 'Word problems', about: 'Maths in real life', icon: 'compass', open: () => showWordProblems(child, { onBack: reopen }) },
    { key: 'games', name: 'Mini games', about: 'Play and learn', icon: 'rocket', open: () => showGames(child, { onBack: reopen }) },
  ];

  show(screen({ title: 'Maths', onBack },
    el('div', { class: 'activity-grid' }, ...activities.map((a) => el('button', {
      class: `activity-tile${a.open ? '' : ' activity-soon'}`,
      onclick: a.open || undefined,
      'aria-disabled': a.open ? null : 'true',
    },
      el('span', { class: 'activity-icon subject-maths' }, icon(a.icon)),
      el('span', { class: 'activity-name' }, a.name),
      el('span', { class: 'activity-about' }, a.about))))));
}
