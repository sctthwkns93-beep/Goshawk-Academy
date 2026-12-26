// The Tackle box: buy rods and bait with stars, and choose which to use. Opened from the fishing
// game's start screen (js/screens/fishing.js). Items and prices are in js/content/tackle.js.
import { el, openPopup, confirmBox, message } from '../ui.js';
import { icon } from '../icons.js';
import { TACKLE, tackleSprite, tackleShopItem, hasTackle } from '../content/tackle.js';
import { spriteUrl } from '../content/fishing-art.js';
import { saveTackle } from '../data/tackle.js';
import { cachedStars, getStarBalance, buyItem } from '../data/rewards.js';
import { playFanfare } from '../engine/sounds.js';

// owned: Set of owned item ids, added to when something is bought; null when it could not be read.
// chosen: { rod, bait } ids, changed as the child picks.
export function openTackleBox(child, { owned, chosen, onClose = null }) {
  let stars = cachedStars(child.id);
  let done = false;
  let buying = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); if (onClose) onClose(); };
  const forget = openPopup(close);

  const starChip = el('span', { class: 'tackle-stars' });
  const note = el('div', { class: 'tackle-note' });
  const body = el('div', { class: 'tackle-body' });

  function use(kind, t) {
    chosen[kind] = t.id;
    saveTackle(child.id, chosen);
    draw();
  }

  async function buy(kind, t) {
    if (buying) return;
    note.replaceChildren();
    const sure = await confirmBox({ title: `Buy the ${t.name.toLowerCase()}?`, text: `This costs ${t.price} stars. You have ${stars}. It is yours to keep.`, confirmLabel: 'Buy', cancelLabel: 'Not now' });
    if (!sure || done) return;
    buying = true;
    draw();
    try {
      stars = await buyItem(child.id, tackleShopItem(kind, t));
      owned.add(tackleShopItem(kind, t).id);
      chosen[kind] = t.id; // straight onto the line
      saveTackle(child.id, chosen);
      playFanfare();
    } catch (e) {
      note.replaceChildren(message(e && e.message === 'not_enough' ? 'Not enough stars yet.' : 'Could not buy it. Check the internet connection.'));
    }
    buying = false;
    draw();
  }

  function card(kind, t) {
    const mine = hasTackle(owned || new Set(), kind, t);
    const using = chosen[kind] === t.id;
    const pic = tackleSprite(kind, t);
    let action;
    if (using) action = el('span', { class: 'tackle-using' }, 'Using');
    else if (mine) action = el('button', { class: 'btn btn-ghost', 'aria-label': `Use the ${t.name.toLowerCase()}`, onclick: () => use(kind, t) }, 'Use');
    else if (stars < t.price) action = el('span', { class: 'tackle-need' }, icon('star'), `${t.price}`, el('small', {}, `${t.price - stars} to go`));
    else action = el('button', { class: 'btn', disabled: buying || !owned, 'aria-label': `Buy the ${t.name.toLowerCase()} for ${t.price} stars`, onclick: () => buy(kind, t) }, 'Buy', icon('star'), `${t.price}`);
    return el('div', { class: `tackle-card${using ? ' is-using' : ''}${t.price >= 500 ? ' is-gold' : ''}` },
      el('img', { class: 'tackle-pic', alt: '', src: spriteUrl(pic, 6), style: `width:${pic.width * 2}px` }),
      el('div', { class: 'tackle-words' }, el('strong', {}, t.name), el('span', {}, t.about)),
      el('div', { class: 'tackle-action' }, action));
  }

  function draw() {
    starChip.replaceChildren(icon('star'), String(stars));
    const group = (kind, title) => el('section', { class: 'tackle-group' }, el('h3', {}, title), ...TACKLE[kind].map((t) => card(kind, t)));
    body.replaceChildren(group('rod', 'Rods'), group('bait', 'Bait'));
  }

  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tackle box' },
    el('div', { class: 'dialog tackle-box' },
      el('div', { class: 'tackle-head' }, el('h2', {}, 'Tackle box'), starChip),
      note, body,
      el('div', { class: 'row tackle-foot' }, el('button', { class: 'btn', onclick: close }, 'Done'))));
  if (!owned) note.replaceChildren(message('The shop could not be opened just now. Check the internet connection.'));
  draw();
  document.body.append(overlay);
  // The true balance, in case stars were earned on another device.
  getStarBalance(child.id).then((n) => { if (!done && !buying) { stars = n; draw(); } }).catch(() => {});
  return close;
}
