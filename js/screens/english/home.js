// English home page: one big tile per activity. Activities still to come are shown greyed out.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSpelling } from './spelling.js';
import { showEnglishQuickfire } from './quickfire.js';
import { showEnglishTopics } from './topics.js';
import { showReading } from './reading.js';
import { showEnglishGames } from './games.js';

export function showEnglishHome(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showEnglishHome(child, { onBack });

  const activities = [
    { key: 'spelling', name: 'Spelling', about: 'Learn your words', icon: 'target', open: () => showSpelling(child, { onBack: reopen }) },
    { key: 'quickfire', name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showEnglishQuickfire(child, { onBack: reopen }) },
    { key: 'practice', name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showEnglishTopics(child, { onBack: reopen }) },
    { key: 'reading', name: 'Reading', about: 'Stories, facts and poems', icon: 'compass', open: () => showReading(child, { onBack: reopen }) },
    { key: 'games', name: 'Mini games', about: 'Play and learn', icon: 'rocket', open: () => showEnglishGames(child, { onBack: reopen }) },
  ];

  show(screen({ title: 'English', onBack },
    el('div', { class: 'activity-grid' }, ...activities.map((a) => el('button', {
      class: `activity-tile${a.open ? '' : ' activity-soon'}`,
      onclick: a.open || undefined,
      'aria-disabled': a.open ? null : 'true',
    },
      el('span', { class: 'activity-icon subject-english' }, icon(a.icon)),
      el('span', { class: 'activity-name' }, a.name),
      el('span', { class: 'activity-about' }, a.about))))));
}
