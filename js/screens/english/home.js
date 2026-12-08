// English home page: one big tile per activity. Activities still to come are shown greyed out.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSpelling } from './spelling.js';

export function showEnglishHome(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showEnglishHome(child, { onBack });

  const activities = [
    { key: 'spelling', name: 'Spelling', about: 'Learn your words', icon: 'target', open: () => showSpelling(child, { onBack: reopen }) },
    { key: 'quickfire', name: 'Quick-fire', about: 'Coming soon', icon: 'bolt' },
    { key: 'practice', name: 'Topic practice', about: 'Coming soon', icon: 'book' },
    { key: 'reading', name: 'Reading', about: 'Coming soon', icon: 'compass' },
    { key: 'games', name: 'Mini games', about: 'Coming soon', icon: 'rocket' },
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
