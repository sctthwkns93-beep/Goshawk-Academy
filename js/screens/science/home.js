// Science home page: one big tile per activity.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showScienceQuickfire } from './quickfire.js';
import { showScienceTopics } from './topics.js';
import { showSortUnits } from './sort.js';
import { showScienceGames } from './games.js';

export function showScienceHome(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showScienceHome(child, { onBack });

  const activities = [
    { key: 'practice', name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showScienceTopics(child, { onBack: reopen }) },
    { key: 'quickfire', name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showScienceQuickfire(child, { onBack: reopen }) },
    { key: 'sort', name: 'Sort it', about: 'Group them up', icon: 'target', open: () => showSortUnits(child, { onBack: reopen }) },
    { key: 'games', name: 'Mini games', about: 'Play and learn', icon: 'rocket', open: () => showScienceGames(child, { onBack: reopen }) },
  ];

  show(screen({ title: 'Science', onBack },
    el('div', { class: 'activity-grid' }, ...activities.map((a) => el('button', {
      class: `activity-tile${a.open ? '' : ' activity-soon'}`,
      onclick: a.open || undefined,
      'aria-disabled': a.open ? null : 'true',
    },
      el('span', { class: 'activity-icon subject-science' }, icon(a.icon)),
      el('span', { class: 'activity-name' }, a.name),
      el('span', { class: 'activity-about' }, a.about))))));
}
