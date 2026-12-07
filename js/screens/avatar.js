// Avatar page: dress the goshawk with items the child owns. Saves automatically.
import { el, show, screen, message } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { renderAvatar } from '../avatar.js';
import { SLOTS, ITEMS } from '../data/items.js';
import { getOwnedItemIds, saveAvatar } from '../data/avatar.js';

export async function showAvatar(child, { onBack }) {
  applyTheme(child.theme);
  let slot = SLOTS[0].key;
  let owned = new Set();
  const avatar = { ...(child.avatar || {}) };

  const stageWrap = el('div', { class: 'avatar-big' });
  const tabs = el('div', { class: 'slot-tabs', role: 'tablist' });
  const grid = el('div', { class: 'item-grid' });
  const note = el('div');

  function drawStage() {
    stageWrap.replaceChildren(renderAvatar(avatar));
  }

  function drawTabs() {
    tabs.replaceChildren(...SLOTS.map((s) => el('button', {
      class: 'slot-tab', role: 'tab', 'aria-selected': String(s.key === slot),
      onclick: () => { slot = s.key; drawTabs(); drawItems(); },
    }, s.name)));
  }

  function drawItems() {
    const items = ITEMS.filter((item) => item.slot === slot);
    if (!items.length) {
      grid.replaceChildren(el('p', { class: 'muted item-empty' }, 'No items here yet. More are coming soon.'));
      return;
    }
    grid.replaceChildren(...items.map((item) => {
      const has = owned.has(item.id);
      const wearing = avatar[slot] === item.id;
      return el('button', {
        class: `item-tile${wearing ? ' item-on' : ''}${has ? '' : ' item-locked'}`,
        'aria-pressed': String(wearing),
        'aria-label': has ? item.name : `${item.name}, locked`,
        onclick: () => has && toggle(item),
      },
        renderAvatar({ [item.slot]: item.id }, { className: 'avatar-thumb' }),
        el('span', { class: 'item-name' }, item.name),
        has ? null : el('span', { class: 'item-price' }, icon('lock'), `${item.price} stars`));
    }));
  }

  let saveTimer = null;
  function toggle(item) {
    const before = { ...avatar };
    if (avatar[item.slot] === item.id) delete avatar[item.slot];
    else avatar[item.slot] = item.id;
    drawStage();
    drawItems();
    note.replaceChildren();
    // Wait a moment so quick taps only save once.
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await saveAvatar(child.id, { ...avatar });
        child.avatar = { ...avatar };
      } catch {
        Object.keys(avatar).forEach((k) => delete avatar[k]);
        Object.assign(avatar, child.avatar || before);
        drawStage();
        drawItems();
        note.replaceChildren(message('Could not save. Check the internet connection and try again.'));
      }
    }, 600);
  }

  drawStage();
  drawTabs();
  grid.replaceChildren(el('p', { class: 'muted item-empty' }, 'Loading'));
  show(screen({ title: 'Dress up', onBack },
    el('div', { class: 'avatar-layout' },
      stageWrap,
      el('div', { class: 'card avatar-panel' }, tabs, grid, note))));

  try {
    owned = await getOwnedItemIds(child.id);
    drawItems();
  } catch {
    grid.replaceChildren(message('Could not load your items. Check the internet connection.'));
  }
}
