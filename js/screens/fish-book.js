// The fish book: a pop-up showing every fish in the pond. Fish not caught yet are dark shapes.
// Each caught fish shows its biggest length and how many have been landed (see data/fishing.js).
import { el, openPopup } from '../ui.js';
import { FISH, fishSprite, spriteUrl } from '../content/fishing-art.js';

// records: a Map of fish id to { cm, count }.
export function openFishBook(child, records) {
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const total = FISH.length;
  const have = FISH.filter((f) => records.has(f.id)).length;
  const card = (f) => {
    const r = records.get(f.id);
    return el('div', { class: `fish-card${r ? '' : ' unseen'}` },
      el('img', { class: 'fish-card-img', alt: r ? f.name : 'Not caught yet', src: spriteUrl(fishSprite(f.id), 5) }),
      el('p', { class: 'fish-card-name' }, r ? f.name : '???'),
      el('p', { class: 'fish-card-note' }, r ? `Biggest: ${r.cm} cm` : 'Not caught yet'),
      r ? el('p', { class: 'fish-card-note' }, `Landed: ${r.count}`) : null);
  };
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
    el('div', { class: 'dialog centre-text fish-book' },
      el('h2', {}, 'Fish book'),
      el('p', {}, `${have} of ${total} fish found`),
      el('div', { class: 'fish-grid' }, ...FISH.map(card)),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'Close'))));
  document.body.append(overlay);
}
