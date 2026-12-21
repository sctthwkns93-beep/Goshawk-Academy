// Launch screen: the school crest, a button for each child, then Play. The cog opens the parent area.
// Behind it, the school outside with children walking about (startBackdrop in intro.js).
import { el, show, message } from '../ui.js';
import { getChildren } from '../data/family.js';
import { applyTheme } from '../themes.js';
import { DEFAULT_THEME } from '../config.js';
import { icon } from '../icons.js';
import { renderCharacter } from '../avatar.js';
import { loadIntro, startBackdrop } from './intro.js';

// onPlay(child) runs when Play is tapped. onParent opens the parent area (PIN first).
export async function showPicker({ onPlay, onParent }) {
  applyTheme(DEFAULT_THEME);
  const row = el('div', { class: 'launch-children' }, el('p', { class: 'launch-note' }, 'Loading'));
  const playSlot = el('div', { class: 'launch-play' });
  const sky = el('canvas', { class: 'launch-sky', 'aria-hidden': 'true' });
  show(el('div', { class: 'launch' }, sky,
    el('header', { class: 'launch-brand' },
      el('img', { class: 'launch-crest', src: 'img/brand/crest.png', width: '128', height: '144', alt: '', draggable: 'false' }),
      el('h1', { class: 'launch-title' }, 'Goshawk Academy')),
    el('main', { class: 'launch-pick' }, row, playSlot),
    el('button', { class: 'corner-btn launch-settings', 'aria-label': 'Parent area', onclick: onParent }, icon('settings')),
  ));

  loadIntro().catch(() => {});
  startBackdrop(sky);

  let children;
  try {
    children = await getChildren();
  } catch {
    row.replaceChildren(message('Could not load profiles. Check the internet connection.'));
    return;
  }
  if (!children.length) {
    row.replaceChildren(el('div', { class: 'card picker-empty' },
      el('p', {}, 'No children yet. A parent can add them in the parent area.'),
      el('button', { class: 'btn', onclick: onParent }, 'Open parent area')));
    return;
  }

  const select = (child, button) => {
    for (const other of row.children) other.setAttribute('aria-pressed', String(other === button));
    playSlot.replaceChildren(el('button', {
      class: 'launch-play-btn', 'aria-label': `Play as ${child.nickname}`,
      onclick: (event) => { event.currentTarget.disabled = true; onPlay(child); },
    }, el('span', { class: 'launch-play-icon', 'aria-hidden': 'true' }), 'Play'));
  };
  row.classList.toggle('many', children.length > 3);
  row.replaceChildren(...children.map((child) => {
    const button = el('button', {
      class: 'launch-child', 'aria-pressed': 'false', 'aria-label': child.nickname,
      onclick: () => select(child, button),
    }, renderCharacter(child.avatar), el('span', { class: 'launch-name' }, child.nickname));
    return button;
  }));
}
