// The collection album: a book with four pages, opened from the album cabinet in the trophy room
// and from the fishing game (app/album-design.md). Fish, school supplies, pets and lost treasures.
// The fishing game shows only Fish and School supplies, so the whole collection is in the trophy room.
// Things not found yet are dark shapes. A finished page turns gold and pays a one-off star bonus.
import { el, openPopup } from '../ui.js';
import { FISH, SUPPLIES, fishSprite, supplySprite, spriteUrl } from '../content/fishing-art.js';
import { TREASURES, foundIn, treasureSprite } from '../content/treasures.js';
import { PET_SLOTS } from '../data/dorm.js';
import { ALBUM_STARS } from '../balance.js';
import { loadAlbum, pageCount, payFullPages, FIRST_FISH } from '../data/album.js';
import { petPicture } from '../world/pet-pictures.js';
import { playFanfare } from '../engine/sounds.js';

const dateText = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
const onDay = (at) => dateText.format(new Date(at));
const capital = (s) => s[0].toUpperCase() + s.slice(1);

// A sharp pixel picture. w and h are its size in art pixels; the page's --px sets the scale.
function picture(canvas, alt) {
  return el('img', { class: 'album-pic', alt, src: spriteUrl(canvas, 6), style: `--w:${canvas.width};--h:${canvas.height}` });
}

// Each page ready to draw. data: from loadAlbum() in js/data/album.js.
function albumPages(data, images) {
  const fishItem = (f) => {
    const r = data.fish.get(f.id);
    const rare = !!f.rare;
    return { id: f.id, rare, found: !!r, name: f.name, canvas: fishSprite(f.id), lines: r ? [`Biggest: ${r.cm} cm`, `Caught: ${r.count}`] : [rare ? 'Very rare. A bonus fish!' : 'Not caught yet'] };
  };
  return [
    { id: 'fish', title: 'Fish', how: 'Catch fish at the pond in the hall.', tab: fishSprite('goldfish'),
      groups: [{ items: [...FISH.filter((f) => !f.rare), ...FISH.filter((f) => f.rare)].map(fishItem) }] },
    { id: 'supplies', title: 'School supplies', short: 'Supplies', how: 'They sometimes turn up on the end of your fishing line.', tab: supplySprite('ruler'),
      groups: [{ items: SUPPLIES.map((sp) => { const at = data.supplies.get(sp.id); return { id: sp.id, found: !!at, name: capital(sp.name), canvas: supplySprite(sp.id), lines: at ? [onDay(at)] : [] }; }) }] },
    { id: 'pets', title: 'Pets', how: 'Choose a pet at the paw crate in your dorm.', tab: petPicture('cat', images),
      groups: [{ items: PET_SLOTS.filter((p) => !p.after || data.pets.has(p.slot)).map((p) => { const mine = data.pets.get(p.slot); return { id: p.slot, found: !!mine, name: mine ? mine.name : p.name, canvas: petPicture(p.kind, images, mine && mine.colour), lines: mine ? [p.name, `Arrived ${onDay(mine.arrived)}`] : ['Not in your dorm yet'], known: true }; }) }] },
    { id: 'treasures', title: 'Lost treasures', short: 'Treasures', how: 'Pass a lesson and look out for a sparkle somewhere in the school.', tab: treasureSprite('storybook'),
      groups: ['maths', 'english', 'science'].map((subject) => ({ subject, items: TREASURES.filter((x) => x.subject === subject).map((x) => {
        const t = foundIn(x, data.treasures) || x;
        const at = data.treasures.get(t.id);
        return { id: t.id, found: !!at, name: t.name, canvas: treasureSprite(t.id), lines: [], fact: t.fact, at };
      }) })) },
    // prizes: the Fish page has two (js/data/album.js), the others one each.
  ].map((p) => (p.id === 'fish'
    ? { ...p, ...pageCount(data, 'more_fish'), prizes: ['fish', 'more_fish'], first: pageCount(data, 'fish').full }
    : { ...p, ...pageCount(data, p.id), prizes: [p.id] }));
}

// Opens the album for a child.
//   startPage: 'fish', 'supplies', 'pets' or 'treasures' (a page finished just now is shown first)
//   only: the pages to show and pay for, or null for the whole album
//   records, found: this visit's fishing, which may not be saved yet
//   images: the school's pictures, for the pets
//   onClose({ paid }): paid is the list of pages that paid their stars this time
export function openAlbumFor(child, { startPage = 'fish', only = null, records = null, found = null, images = null, onClose = null } = {}) {
  let pages = [];
  let waiting = [];
  let paid = [];
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); if (onClose) onClose({ paid }); };
  const forget = openPopup(close);

  // A treasure up close, with its fun fact.
  function openTreasure(item) {
    let gone = false;
    const shut = () => { if (gone) return; gone = true; drop(); top.remove(); };
    const drop = openPopup(shut);
    const top = el('div', { class: 'overlay album-close-up', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === top) shut(); } },
      el('div', { class: 'dialog centre-text' },
        picture(item.canvas, ''),
        el('h2', {}, item.name),
        el('p', {}, item.fact),
        el('p', { class: 'album-found' }, `Found on ${onDay(item.at)}`),
        el('button', { class: 'btn', onclick: shut }, 'Back to the album')));
    document.body.append(top);
  }

  function card(item) {
    const shown = item.found || item.known;
    const inside = [
      el('span', { class: 'album-pic-box' }, picture(item.canvas, '')),
      el('span', { class: 'album-words' },
        el('span', { class: 'album-name' }, shown ? item.name : '???'),
        ...item.lines.map((t) => el('span', { class: 'album-line' }, t))),
    ];
    const cls = `album-card${item.found ? '' : ' unseen'}${item.rare ? ' rare' : ''}`;
    if (item.fact && item.found) return el('button', { class: cls, type: 'button', onclick: () => openTreasure(item) }, ...inside);
    return el('div', { class: cls }, ...inside);
  }

  const sheet = el('div', { class: 'album-sheet' });
  const tabRow = el('div', { class: 'album-tabs', role: 'tablist' });
  let tabs = [];

  function turnTo(id) {
    const p = pages.find((q) => q.id === id) || pages[0];
    const gold = p.full;
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', String(pages[i] === p));
      t.classList.toggle('is-gold', pages[i].full);
    });
    sheet.className = `album-sheet page-${p.id}${gold ? ' is-gold' : ''}`;
    const worth = (ids) => ids.reduce((n, id2) => n + ALBUM_STARS[id2], 0);
    const total = worth(p.prizes);
    const paidNow = worth(p.prizes.filter((q) => paid.includes(q)));
    const due = worth(p.prizes.filter((q) => waiting.includes(q)));
    const prize = due ? `${due} stars waiting for the internet`
      : gold ? `${total} stars earned`
        : p.prizes.length < 2 ? `Finish the page for ${total} stars`
          : p.first ? `${ALBUM_STARS.fish} stars earned. Find all ${p.total} for ${ALBUM_STARS.more_fish} more`
            : `Find ${FIRST_FISH} kinds for ${ALBUM_STARS.fish} stars, all ${p.total} for ${ALBUM_STARS.more_fish} more`;
    sheet.replaceChildren(...[
      paidNow ? el('p', { class: 'album-prize', role: 'status' }, `${gold ? 'Page finished!' : `You found ${FIRST_FISH} kinds of fish!`} You earned ${paidNow} stars.`) : null,
      el('div', { class: 'album-head' },
        el('div', {}, el('h2', {}, p.title), el('p', {}, gold ? 'You found them all!' : p.how)),
        el('div', { class: 'album-score' },
          el('strong', {}, gold ? 'Gold page' : `${p.have} of ${p.total}`),
          el('span', {}, prize))),
      el('div', { class: 'album-body' }, ...p.groups.map((g) => el('section', { class: `album-group${g.subject ? ` of-${g.subject}` : ''}` },
        g.subject ? el('h3', {}, capital(g.subject)) : null,
        el('div', { class: 'album-grid' }, ...g.items.map(card))))),
      only ? el('p', { class: 'album-signpost' }, 'See your whole collection in the Trophy room.') : null,
    ].filter(Boolean));
    sheet.scrollTop = 0;
  }

  // Reads everything, pays for any page finished since last time, then shows the book.
  async function fill() {
    sheet.className = 'album-sheet';
    sheet.replaceChildren(el('p', { class: 'album-wait' }, 'Opening the album...'));
    try {
      const data = await loadAlbum(child, { records, found });
      if (done) return;
      // A page not shown here keeps its stars until the trophy room, so they are seen arriving.
      const shown = albumPages(data, images).filter((p) => !only || only.includes(p.id));
      const result = await payFullPages(child.id, data, shown.flatMap((p) => p.prizes));
      paid = result.paid;
      waiting = result.waiting;
      if (done) { if (paid.length && onClose) onClose({ paid }); return; } // closed while paying
      pages = shown;
      tabs = pages.map((p) => el('button', { class: 'album-tab', type: 'button', role: 'tab', onclick: () => turnTo(p.id) },
        el('img', { alt: '', src: spriteUrl(p.tab, 3) }), el('span', {}, p.short || p.title)));
      tabRow.replaceChildren(...tabs);
      turnTo((pages.find((p) => p.prizes.includes(paid[0])) || {}).id || startPage);
      if (paid.length) playFanfare();
    } catch {
      if (done) return;
      sheet.replaceChildren(el('div', { class: 'album-wait' },
        el('p', {}, 'The album could not be opened just now. Check the internet connection and try again.'),
        el('button', { class: 'btn', onclick: fill }, 'Try again')));
    }
  }

  const overlay = el('div', { class: 'overlay album-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Collection album' },
    el('div', { class: 'album' },
      tabRow,
      el('button', { class: 'album-x', type: 'button', 'aria-label': 'Close the album', onclick: close }, '×'),
      el('div', { class: 'album-cover' }, sheet)));
  document.body.append(overlay);
  fill();
  return close;
}
