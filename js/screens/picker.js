// Profile picker (simple Phase 1 version; styled properly in Phase 2).
import { el, show, screen, message } from '../ui.js';
import { getChildren } from '../data/family.js';

export async function showPicker({ onPick, onParent }) {
  const grid = el('div', { class: 'picker-grid' }, el('p', { class: 'muted' }, 'Loading'));
  show(screen({
    title: 'Who is learning today?',
    actions: [el('button', { class: 'icon-btn', 'aria-label': 'Parent area', onclick: onParent }, '⚙')],
  }, grid));

  try {
    const children = await getChildren();
    if (!children.length) {
      grid.replaceChildren(el('div', { class: 'card centre-text' },
        el('p', {}, 'No children yet. A parent can add them in the parent area.'),
        el('button', { class: 'btn', onclick: onParent }, 'Open parent area')));
      return;
    }
    grid.replaceChildren(...children.map((child) => el('button', {
      class: 'picker-tile', onclick: () => onPick(child),
    }, el('span', { class: 'picker-initial', 'aria-hidden': 'true' }, child.nickname.charAt(0).toUpperCase()),
       el('span', { class: 'picker-name' }, child.nickname))));
  } catch {
    grid.replaceChildren(message('Could not load profiles. Check the internet connection.'));
  }
}

// Placeholder until the Home screen is built in Phase 2.
export function showHomePlaceholder(child, { onSwitch }) {
  show(screen({ title: `Hello, ${child.nickname}!`, onBack: onSwitch },
    el('div', { class: 'card centre-text' },
      el('p', { class: 'lead' }, 'Your Home screen with English, Maths and Science arrives in the next phase.'),
      el('button', { class: 'btn', onclick: onSwitch }, 'Switch profile'))));
}
