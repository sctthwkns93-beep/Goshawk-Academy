// Child settings: the PIN-locked way into the parent area.
// (The "Choose your world" picker was removed on 18 Dec 2026: the app has one fixed look now,
// and a child's colour is chosen in the Wardrobe at the bathroom mirror.)
import { el, show, screen } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';

export function showSettings(child, { onBack, onParent }) {
  applyTheme();
  show(screen({ title: 'Settings', onBack },
    el('div', { class: 'card' },
      el('h2', {}, 'For grown-ups'),
      el('button', { class: 'btn btn-ghost btn-wide', onclick: onParent }, icon('lock'), el('span', {}, 'Parent area'))),
  ));
}
