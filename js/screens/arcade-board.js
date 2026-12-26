// The family leaderboard pop-up, shared by every arcade game: this week (resets on Monday) or all time.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { getChildren } from '../data/family.js';
import { characterOf, characterPreview } from '../world/character.js';
import { leaderboard, thisWeek } from '../data/arcade.js';
import { isTester } from '../data/rewards.js';

// Every child on the account, always including the one playing (offline: just them). The tester is
// left out unless it is the one playing, so its scores never count against the children's.
export async function familyOf(child) {
  const all = await getChildren().catch(() => [child]);
  const family = all.filter((c) => c.id === child.id || !isTester(c.id));
  return family.some((c) => c.id === child.id) ? family : [child, ...family];
}

// goes: finished goes for the family (js/data/arcade.js). pickBest: the best go in a list.
// text(go): the score as the children see it. none: shown for a child with no go.
// levels: for a game whose levels each have their own board, [{ key, name }] (a go then has .level),
// and level: the key of the one to show first.
export function showLeaderboard({ child, family, goes, pickBest, text, none = 'Not played yet', levels = null, level = null }) {
  let tab = 'week';
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const list = el('ol', { class: 'racer-board' });
  const TABS = [['week', 'This week'], ['all', 'All time']];
  const tabs = TABS.map(([key, name]) => el('button', { class: 'racer-tab', onclick: () => { tab = key; fill(); } }, name));
  const levelTabs = (levels || []).map((l) => el('button', { class: 'racer-tab', onclick: () => { level = l.key; fill(); } }, l.name));
  function fill() {
    levelTabs.forEach((b, i) => b.setAttribute('aria-pressed', String(levels[i].key === level)));
    const own = levels ? goes.filter((g) => g.level === level) : goes;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(TABS[i][0] === tab)));
    const rows = leaderboard(family, tab === 'week' ? thisWeek(own) : own, pickBest);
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
      levels ? el('div', { class: 'racer-tabs board-levels' }, ...levelTabs) : null,
      el('div', { class: 'racer-tabs' }, ...tabs),
      list,
      el('p', { class: 'hint' }, 'The weekly board starts again every Monday.'),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'Close'))));
  fill();
  document.body.append(overlay);
}

// The Leaderboard button on a game's end screen.
export const boardButton = (open) => el('button', { class: 'btn btn-ghost arcade-board-btn', onclick: open }, icon('trophy'), 'Leaderboard');

// The start screen shared by the arcade games: what to do, the family's top 3 this week (tap it for
// the full leaderboard) and Start. It covers the whole play area and scrolls if the screen is short,
// so nothing is ever cut off. className: the game's own name for it.
// lines: [[audio id, text], ...]. best: a line about the child's own best, or null.
// goes: null when they could not be read (offline), which leaves the leaderboard out.
export function gameIntro({ className, title, lines, best, family, goes, pickBest, text, start, onStart, startClass = '', openBoard }) {
  const top = goes ? leaderboard(family, thisWeek(goes), pickBest).filter((r) => r.go).slice(0, 3) : [];
  const board = goes ? el('button', { class: 'arcade-mini', 'aria-label': 'Open the leaderboard', onclick: openBoard },
    el('span', { class: 'arcade-mini-title' }, icon('trophy'), 'Leaderboard'),
    el('span', { class: 'arcade-mini-when' }, 'This week'),
    ...(top.length
      ? top.map((r, i) => el('span', { class: 'arcade-mini-row' },
        el('span', { class: 'arcade-mini-pos' }, String(i + 1)),
        el('span', { class: 'arcade-mini-name' }, r.child.nickname),
        el('span', { class: 'arcade-mini-score' }, text(r.go))))
      : [el('span', { class: 'arcade-mini-none' }, 'Nobody yet. Be the first!')]),
    el('span', { class: 'arcade-mini-more' }, 'See everyone')) : null;
  return el('div', { class: `arcade-intro ${className}` },
    el('div', { class: `card arcade-intro-card${board ? ' has-board' : ''}` },
      el('div', { class: 'arcade-intro-words' },
        el('h2', {}, title),
        ...lines.map(([id, words]) => el('p', { 'data-audio-id': id }, words)),
        best ? el('p', { class: 'racer-best' }, icon('star'), best) : null),
      board,
      el('button', { class: `btn arcade-start ${startClass}`, onclick: onStart }, start)));
}
