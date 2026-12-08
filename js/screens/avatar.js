// Avatar page: dress the goshawk with items the child owns. Saves automatically.
import { el, show, screen, message, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { renderAvatar } from '../avatar.js';
import { SLOTS, ITEMS } from '../data/items.js';
import { getOwnedItemIds, saveAvatar } from '../data/avatar.js';
import { cachedStars, getStarBalance, buyItem } from '../data/rewards.js';
import { checkBadges } from '../data/badge-check.js';
import { showNewBadges } from './badge-popup.js';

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
        onclick: () => (has ? toggle(item) : buy(item)),
      },
        renderAvatar({ [item.slot]: item.id }, { className: 'avatar-thumb' }),
        el('span', { class: 'item-name' }, item.name),
        has ? null : el('span', { class: `item-price${stars >= item.price ? ' item-affordable' : ''}` }, icon('star'), `${item.price}`));
    }));
  }

  // ---------- Stars and buying ----------
  let stars = cachedStars(child.id);
  const starChip = el('span', { class: 'star-chip', 'aria-label': 'Your stars' }, icon('star'), el('span', {}, String(stars)));
  function drawStars() { starChip.lastChild.textContent = String(stars); }

  async function buy(item) {
    note.replaceChildren();
    if (stars < item.price) {
      note.replaceChildren(message(`You need ${item.price - stars} more stars for the ${item.name.toLowerCase()}. Keep learning to earn them!`, 'info'));
      return;
    }
    const sure = await confirmBox({ title: `Buy the ${item.name.toLowerCase()}?`, text: `It costs ${item.price} stars. You have ${stars}.`, confirmLabel: 'Buy it', cancelLabel: 'Not now' });
    if (!sure) return;
    try {
      stars = await buyItem(child.id, item);
      owned.add(item.id);
      drawStars();
      toggle(item);
    } catch (e) {
      note.replaceChildren(message(e.message === 'not_enough' ? 'Not enough stars yet.' : 'Could not buy it. Check the internet connection and try again.'));
      getStarBalance(child.id).then((b) => { stars = b; drawStars(); drawItems(); }).catch(() => {});
    }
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
        // Buying or completing an outfit can earn a badge.
        checkBadges(child).then(showNewBadges);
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
    el('div', { class: 'avatar-stars' }, starChip),
    el('div', { class: 'avatar-layout' },
      stageWrap,
      el('div', { class: 'card avatar-panel' }, tabs, grid, note))));

  try {
    owned = await getOwnedItemIds(child.id);
    stars = await getStarBalance(child.id).catch(() => stars);
    drawStars();
    drawItems();
  } catch {
    grid.replaceChildren(message('Could not load your items. Check the internet connection.'));
  }
}
