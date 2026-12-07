// Profile picker: each child taps their own tile. Tiles show each child's chosen world.
import { el, show, message } from '../ui.js';
import { getChildren } from '../data/family.js';
import { applyTheme, themeKey } from '../themes.js';
import { DEFAULT_THEME } from '../config.js';
import { icon } from '../icons.js';

export async function showPicker({ onPick, onParent }) {
  applyTheme(DEFAULT_THEME);
  const grid = el('div', { class: 'picker-grid' }, el('p', { class: 'muted' }, 'Loading'));
  show(el('div', { class: 'screen' },
    el('h1', { class: 'picker-title' }, 'Who is learning today?'),
    el('main', { class: 'screen-body' }, grid),
    el('button', { class: 'corner-btn', 'aria-label': 'Parent area', onclick: onParent }, icon('lock'), 'Parents'),
  ));

  try {
    const children = await getChildren();
    if (!children.length) {
      grid.replaceChildren(el('div', { class: 'card picker-empty' },
        el('p', {}, 'No children yet. A parent can add them in the parent area.'),
        el('button', { class: 'btn', onclick: onParent }, 'Open parent area')));
      return;
    }
    grid.replaceChildren(...children.map((child) => el('button', {
      class: 'picker-tile', 'data-theme': themeKey(child.theme), onclick: () => onPick(child),
    },
      el('span', { class: 'picker-initial', 'aria-hidden': 'true' }, child.nickname.charAt(0).toUpperCase()),
      el('span', { class: 'picker-name' }, child.nickname),
      el('span', { class: 'picker-year' }, `Year ${child.year_group}`))));
  } catch {
    grid.replaceChildren(message('Could not load profiles. Check the internet connection.'));
  }
}

// Temporary Home screen. Replaced by the full Home screen in the second half of Phase 2.
export function showHomePlaceholder(child, { onSwitch }) {
  applyTheme(child.theme);
  show(el('div', { class: 'screen' },
    el('h1', { class: 'picker-title' }, `Hello, ${child.nickname}!`),
    el('main', { class: 'screen-body' },
      el('div', { class: 'card picker-empty' },
        el('p', { class: 'lead' }, 'Your new Home screen is coming next.'),
        el('button', { class: 'btn', onclick: onSwitch }, 'Switch profile')))));
}
