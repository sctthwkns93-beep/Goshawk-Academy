// The family leaderboard pop-up, shared by every arcade game: this week (resets on Monday) or all time.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { getChildren } from '../data/family.js';
import { characterOf, characterPreview } from '../world/character.js';
import { leaderboard, thisWeek } from '../data/arcade.js';

// Every child on the account, always including the one playing (offline: just them).
export async function familyOf(child) {
  const family = await getChildren().catch(() => [child]);
  return family.some((c) => c.id === child.id) ? family : [child, ...family];
}

// goes: finished goes for the family (js/data/arcade.js). pickBest: the best go in a list.
// text(go): the score as the children see it. none: shown for a child with no go.
export function showLeaderboard({ child, family, goes, pickBest, text, none = 'Not played yet' }) {
  let tab = 'week';
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const list = el('ol', { class: 'racer-board' });
  const TABS = [['week', 'This week'], ['all', 'All time']];
  const tabs = TABS.map(([key, name]) => el('button', { class: 'racer-tab', onclick: () => { tab = key; fill(); } }, name));
  function fill() {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(TABS[i][0] === tab)));
    const rows = leaderboard(family, tab === 'week' ? thisWeek(goes) : goes, pickBest);
    list.replaceChildren(...rows.map((row, i) => {
      const pic = el('span', { class: 'racer-board-pic', 'aria-hidden': 'true' });
      characterPreview(characterOf(row.child)).then((c) => pic.append(c)).catch(() => {});
      return el('li', { class: `racer-board-row${row.child.id === child.id ? ' is-me' : ''}` },
        el('span', { class: 'racer-board-pos' }, row.go ? (i === 0 ? icon('star') : String(i + 1)) : '-'),
        pic,
        el('span', { class: 'racer-board-name' }, row.child.nickname),
        el('span', { class: 'racer-board-time' }, row.go ? text(row.go) : none));
    }));
  }
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Leaderboard' },
    el('div', { class: 'dialog racer-board-card' },
      el('h2', {}, 'Leaderboard'),
      el('div', { class: 'racer-tabs' }, ...tabs),
      list,
      el('p', { class: 'hint' }, 'The weekly board starts again every Monday.'),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'Close'))));
  fill();
  document.body.append(overlay);
}
