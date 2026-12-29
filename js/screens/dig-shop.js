// The two shops beneath the school, which share one purse of coins. The Time Machine's sells weapons and gear
// (js/content/dig-weapons.js, project doc app/time-dig-levels.md, "Coin shop"). The explorer's shop in the Old
// Geography Room sells things for trips (js/content/trip-gear.js, project doc app/geography-trips.md).
import { el, openPopup, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak } from '../engine/voice.js';
import { playClack, playCoins, playPop, playTada } from '../engine/sounds.js';
import { GEAR, WEAPONS, ownsWeapon, weaponOf } from '../content/dig-weapons.js';
import { TRIP_GEAR } from '../content/trip-gear.js';
import { buyGear, coinsOf, digOf, hasGear, holdWeapon } from '../data/dig-save.js';
import { isTester } from '../data/rewards.js';
import { sparkleBurst } from './shop-fun.js';

const coin = () => el('i', { class: 'dig-coin', 'aria-hidden': 'true' });

// How long a thing lasts, shown on its own label so that it stands apart from what it does (Scott).
const lasts = (item, which) => (item.usedUp ? `Next ${which === 'trip' ? 'trip' : 'dig'} only` : 'Yours to keep');

const SHOPS = {
  dig: { title: 'The shop', audio: 'dig.shop', note: 'Bosses are too tough for tricks: every weapon counts as 1 hit on them.', items: [...WEAPONS.map((w) => ({ ...w, weapon: true })), ...GEAR] },
  trip: { title: 'The shop', audio: 'geo.shop', note: 'Earn coins on School Trips and in the Time Machine.', items: TRIP_GEAR },
};

// which: 'dig' or 'trip'. onChange: called when coins are spent, so the purse behind the shop keeps up.
export function showDigShop(child, { which = 'dig', onChange = () => {} } = {}) {
  const purse = el('div', { class: 'dig-shop-purse' });
  const shelf = el('ul', { class: 'dig-shop-shelf' });
  const close = () => { forget(); overlay.remove(); };
  const forget = openPopup(close);
  const { title, audio, note, items } = SHOPS[which];
  // Words said for a child who taps the speaker.
  const aloud = () => items.filter((i) => i.price).map((i) => `${i.name}. ${i.does} ${lasts(i, which)}. ${i.soon ? 'Coming soon.' : `${i.price} coins.`}`).join(' ');

  function tile(item) {
    const dig = digOf(child);
    const coins = coinsOf(child);
    const mine = item.weapon ? ownsWeapon(dig, item.id) : hasGear(dig, item);
    const inHand = item.weapon && weaponOf(dig).id === item.id;
    const closed = item.soon && !isTester(child.id);
    const act = (label, onclick, more = '') => el('button', { class: `btn btn-small ${more}`, onclick }, label);
    let state;
    if (closed) state = el('span', { class: 'dig-shop-state' }, 'Coming soon');
    else if (inHand) state = el('span', { class: 'dig-shop-state is-mine' }, icon('check'), 'In your hand');
    else if (mine && item.weapon) state = act('Use this', () => { holdWeapon(child, item.id); playPop(); draw(); }, 'btn-ghost');
    else if (mine) state = el('span', { class: 'dig-shop-state is-mine' }, icon('check'), item.ready || 'Yours');
    else if (coins < item.price) state = el('span', { class: 'dig-shop-state' }, `${item.price - coins} more to go`);
    else state = act('Buy', () => buy(item));
    return el('li', { class: `dig-shop-item${closed ? ' is-soon' : ''}${inHand ? ' is-held' : ''}`, 'data-item': item.id },
      // A gap is left for a picture that has not been drawn yet.
      el('span', { class: `dig-shop-pic${item.file ? '' : ' is-empty'}` }, item.file ? el('img', { src: item.file, alt: '' }) : el('span', { 'aria-hidden': 'true' }, '?')),
      el('div', { class: 'dig-shop-words' },
        el('b', {}, item.name),
        el('small', {}, item.does),
        el('span', { class: `dig-shop-lasts ${item.usedUp ? 'is-once' : 'is-keep'}` }, lasts(item, which)),
        el('div', { class: 'dig-shop-foot' },
          item.price && !mine ? el('span', { class: 'dig-shop-price', 'aria-label': `${item.price} coins` }, coin(), String(item.price)) : null,
          state)));
  }
  function draw() {
    const coins = coinsOf(child);
    purse.replaceChildren(coin(), String(coins));
    purse.setAttribute('aria-label', `You have ${coins} coins`);
    shelf.replaceChildren(...items.map(tile));
  }
  let asking = false; // a quick second tap must not ask, or pay, twice
  async function buy(item) {
    if (asking) return;
    asking = true;
    const yes = await confirmBox({ title: `Buy the ${item.name.toLowerCase()}?`, text: `${item.plural ? 'They cost' : 'It costs'} ${item.price} coins. You have ${coinsOf(child)}.`, confirmLabel: 'Buy it', cancelLabel: 'Not now' });
    asking = false;
    if (!yes || !overlay.isConnected) return;
    if (!buyGear(child, item)) { playClack(); draw(); return; }
    playCoins();
    playTada();
    draw();
    onChange();
    const pic = shelf.querySelector(`[data-item="${item.id}"] .dig-shop-pic`);
    if (pic) sparkleBurst(pic);
  }

  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: (e) => { if (e.target === overlay) close(); } },
    el('div', { class: 'dialog dig-shop' },
      el('div', { class: 'dig-shop-top' }, el('h2', {}, title), purse),
      shelf,
      el('p', { class: 'dig-small' }, note),
      el('div', { class: 'row' },
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', 'data-audio-id': audio, onclick: () => speak(aloud()) }, icon('speaker')) : null,
        el('button', { class: 'btn btn-ghost', onclick: close }, 'Close'))));
  draw();
  document.body.append(overlay);
  return close;
}
