// Maths mini games page: one tile per game. Games still to come are shown greyed out.
import { el, show, screen } from '../../../ui.js';
import { icon } from '../../../icons.js';
import { applyTheme } from '../../../themes.js';
import { showSwoopStart } from './swoop.js';
import { showPairsStart } from './pairs.js';
import { showNestStart } from './nest.js';

export function showGames(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showGames(child, { onBack });

  const games = [
    { key: 'swoop', name: 'Goshawk Swoop', about: 'Tap the right answer', icon: 'bolt', open: () => showSwoopStart(child, { onBack: reopen }) },
    { key: 'pairs', name: 'Memory Pairs', about: 'Match the cards', icon: 'star', open: () => showPairsStart(child, { onBack: reopen }) },
    { key: 'nest', name: 'Flight to the Nest', about: 'Fly home', icon: 'compass', open: () => showNestStart(child, { onBack: reopen }) },
  ];

  show(screen({ title: 'Mini games', onBack },
    el('div', { class: 'activity-grid' }, ...games.map((g) => el('button', {
      class: `activity-tile${g.open ? '' : ' activity-soon'}`,
      onclick: g.open || undefined,
      'aria-disabled': g.open ? null : 'true',
    },
      el('span', { class: 'activity-icon subject-maths' }, icon(g.icon)),
      el('span', { class: 'activity-name' }, g.name),
      el('span', { class: 'activity-about' }, g.about))))));
}
