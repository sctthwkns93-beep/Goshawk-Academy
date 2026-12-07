// Child settings: choose your world, plus the PIN-locked way into the parent area.
import { el, show, screen, message } from '../ui.js';
import { icon } from '../icons.js';
import { THEMES, applyTheme, themeKey } from '../themes.js';
import { updateChild } from '../data/family.js';

export function showSettings(child, { onBack, onParent }) {
  applyTheme(child.theme);
  const note = el('div');

  const cards = THEMES.map((t) => el('button', {
    class: 'world-card', 'data-theme': t.key, 'aria-pressed': String(themeKey(child.theme) === t.key),
    onclick: () => choose(t.key),
  },
    el('span', { class: 'world-preview' },
      el('span', { class: 'world-dot subject-english' }),
      el('span', { class: 'world-dot subject-maths' }),
      el('span', { class: 'world-dot subject-science' }),
      el('span', { class: 'world-tick' }, icon('check'))),
    el('span', { class: 'world-name' }, t.name)));

  function mark(key) {
    cards.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.theme === key)));
  }

  async function choose(key) {
    const previous = child.theme;
    if (key === themeKey(previous)) return;
    // Change straight away so it feels instant, then save.
    child.theme = key;
    applyTheme(key);
    mark(key);
    note.replaceChildren();
    try {
      await updateChild(child.id, { theme: key });
    } catch {
      child.theme = previous;
      applyTheme(previous);
      mark(themeKey(previous));
      note.replaceChildren(message('Could not save your world. Check the internet connection and try again.'));
    }
  }

  show(screen({ title: 'Settings', onBack },
    el('div', { class: 'card' },
      el('h2', {}, 'Choose your world'),
      el('div', { class: 'world-grid' }, ...cards),
      note),
    el('div', { class: 'card' },
      el('h2', {}, 'For grown-ups'),
      el('button', { class: 'btn btn-ghost btn-wide', onclick: onParent }, icon('lock'), el('span', {}, 'Parent area'))),
  ));
}
