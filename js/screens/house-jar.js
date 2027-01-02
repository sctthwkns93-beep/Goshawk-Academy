// The house points jar, close up (from the jar in the hall): how full it is, the treat being saved
// for, what each child has added today and how to add more. js/data/house-jar.js does the sums.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { characterOf, characterPreview } from '../world/character.js';
import { HOUSE } from '../balance.js';
import { jarChildren } from '../data/house-jar.js';

export const FULL_NOTE = 'The jar has been filled, well done! Speak to your parent, who can organise your prize and set the next target.';

// jar: from jarState. children: the family. onClose: after it closes (optional).
export function showJar({ child, children: family, jar }) {
  const children = jarChildren(family);
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  // The marbles rise from where this child last saw them.
  const key = `goshawk.jar.${child.id}.seen`;
  let before = 0;
  try {
    const seen = JSON.parse(localStorage.getItem(key) || 'null');
    if (seen && seen.started === jar.started) before = seen.share;
    localStorage.setItem(key, JSON.stringify({ started: jar.started, share: jar.share }));
  } catch { /* not important */ }
  const fill = el('div', { class: 'jar-fill', style: `height:${before * 100}%` });
  const left = Math.max(0, jar.size - jar.total);
  const rows = children.map((c) => {
    const pic = el('span', { class: 'jar-pic', 'aria-hidden': 'true' });
    characterPreview(characterOf(c)).then((p) => pic.append(p)).catch(() => {});
    const points = jar.today[c.id] || 0;
    return el('li', {}, pic, el('span', { class: 'jar-name' }, c.nickname),
      el('span', { class: 'jar-bar', 'aria-hidden': 'true' }, el('i', { style: `width:${(points / HOUSE.dayCap) * 100}%` })),
      el('span', { class: 'jar-points' }, points >= HOUSE.dayCap ? `${points}, all done!` : `${points} of ${HOUSE.dayCap}`));
  });
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'House points jar', onclick: (e) => { if (e.target === overlay) close(); } },
    el('div', { class: 'dialog jar-card' },
      el('h2', {}, 'House points jar'),
      el('div', { class: 'jar-main' },
        el('div', { class: 'jar-glass', role: 'img', 'aria-label': `${jar.total} of ${jar.size} points` }, fill),
        el('div', { class: 'jar-words' },
          el('p', { class: 'jar-total' }, el('strong', {}, String(Math.min(jar.total, jar.size))), ` of ${jar.size} points`),
          el('p', {}, jar.full ? FULL_NOTE : `${left <= jar.size * 0.3 ? 'Only ' : ''}${left} more to go!`),
          jar.reward ? el('p', { class: 'jar-reward' }, icon('star'), el('span', {}, el('small', {}, jar.full ? 'Your prize' : 'When it is full'), jar.reward)) : null)),
      // While the jar is full nothing more counts, so today's points and how to add more are left out.
      jar.full ? null : el('h3', {}, 'Added today'),
      jar.full ? null : el('ul', { class: 'jar-today' }, ...rows),
      jar.filled ? el('p', { class: 'jar-how' }, `Jars filled so far: ${jar.filled}`) : null,
      !jar.full && children.length > 1 ? el('p', { class: `jar-team${jar.teamToday ? ' is-on' : ''}` }, icon(jar.teamToday ? 'check' : 'users'),
        jar.teamToday ? `Team bonus! ${HOUSE.team} extra points today.` : `Team bonus: ${HOUSE.team} extra points when everyone adds some today.`) : null,
      jar.full ? null : el('p', { class: 'jar-how' }, `Lessons add ${HOUSE.lesson}, practice adds ${HOUSE.practice} and daily learning tasks add ${HOUSE.task}.`),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'OK'))));
  document.body.append(overlay);
  requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.height = `${jar.share * 100}%`; }));
  return close;
}
