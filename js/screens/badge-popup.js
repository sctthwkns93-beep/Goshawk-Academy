// "New badge!" pop-up, shown one badge at a time after an activity or a purchase.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { playFinish } from '../engine/sounds.js';

export function badgeMedal(badge) {
  const picture = badge.art ? el('img', { src: `img/badges/${badge.art}`, alt: '' }) : icon(badge.icon);
  return el('span', { class: `badge-medal badge-${badge.section}` }, picture);
}

export function showNewBadges(badges) {
  if (!badges || !badges.length) return Promise.resolve();
  return badges.reduce((chain, badge) => chain.then(() => new Promise((resolve) => {
    playFinish();
    let forget = () => {};
    const close = () => { forget(); overlay.remove(); resolve(); };
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'New badge' },
      el('div', { class: 'dialog badge-pop' },
        el('p', { class: 'badge-pop-title' }, 'New badge!'),
        el('div', { class: `badge-pop-medal badge-${badge.section}` }, badgeMedal(badge)),
        el('h2', {}, badge.name),
        el('p', { class: 'muted' }, badge.how),
        el('button', { class: 'btn btn-wide', onclick: close }, 'Brilliant!')));
    forget = openPopup(close);
    document.body.append(overlay);
  })), Promise.resolve());
}
