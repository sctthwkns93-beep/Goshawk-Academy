// The dorm shop (Scott, 26 Dec 2026, app/dorm-rework.md): one full screen shop for pets and
// decorations, in the style of the Wardrobe and sharing its styles (.wd-*). On the left a window
// into the child's own dorm shows what they are trying, in its own fixed place; on the right a game menu:
// tabs, a grid of things, one action button (Buy, Put away, Put back or Need more) and Done.
// Everything is saved as it happens. Tapping a tile only tries it: nothing is spent or moved until
// the action button. Opened by the paint pots, the paw crate or the star button.
import { el, show, backTo, confirmBox, message, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { getOwnedItemIds } from '../data/avatar.js';
import { cachedStars, getStarBalance, buyItem, isTester } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { DECOR, SHOP_TABS, decorShopId, dormOf, placeItem, saveDorm, PET_SLOTS, petShopId, petsOf, cleanPetName, addPet, furnish } from '../data/dorm.js';
import { PROPS, TILE } from '../world/sprites.js';
import { petPicture } from '../world/pet-pictures.js';
import { PET_COLOURS, petColour } from '../world/pet-colours.js';
import { createWorld } from '../world/engine.js';
import { playTada, playPop, playSplash, playFlap } from '../engine/sounds.js';
import { showLegendary } from './legendary.js';
import { flyStars, sparkleBurst, starsLand } from './shop-fun.js';

// Where the window looks for each pet, in tiles (the cat and dog potter about near here).
const PET_VIEW = { cat: { x: 27, y: 15 }, dog: { x: 24, y: 14 }, budgie: { x: 22.5, y: 12.5 }, fish: { x: 20, y: 12.5 }, guinea: { x: 31, y: 12.5 } };
// A new cat or dog runs in from here, just out of the window's sight.
const RUN_IN = { cat: { x: 21, y: 13 }, dog: { x: 18, y: 14 } };
const ARRIVE_MS = 2000; // when a new pet has made its entrance (npcs.js, ENTER_MS)
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A picture of a decoration, drawn from the room art just as it stands in the room.
function decorPicture(item, images) {
  const only = PROPS[item.props[0].name];
  if (only.sw) {
    // A finer picture than the room's art (the golden goshawk): shown whole.
    const c = el('canvas', { class: 'wd-thumb', width: only.sh + 4, height: only.sh + 4 });
    c.getContext('2d').drawImage(images[only.sheet], only.sx, only.sy, only.sw, only.sh, 2 + Math.floor((only.sh - only.sw) / 2), 2, only.sw, only.sh);
    return c;
  }
  const parts = item.props.map((p) => {
    const def = PROPS[p.name];
    const tw = Math.ceil(def.w / TILE);
    const th = Math.ceil(def.h / TILE);
    return { def, x: p.x * TILE + Math.floor((tw * TILE - def.w) / 2) + (p.ox || 0), y: (p.y + th) * TILE - def.h + (p.oy || 0), z: (p.y + th) * TILE + (def.sort || 0) };
  }).sort((a, b) => a.z - b.z);
  const x0 = Math.min(...parts.map((p) => p.x));
  const y0 = Math.min(...parts.map((p) => p.y));
  const w = Math.max(...parts.map((p) => p.x + p.def.w)) - x0;
  const h = Math.max(...parts.map((p) => p.y + p.def.h)) - y0;
  const size = Math.max(w, h, 24) + 4;
  const c = el('canvas', { class: 'wd-thumb', width: size, height: size });
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const ox = Math.floor((size - w) / 2) - x0;
  const oy = Math.floor((size - h) / 2) - y0;
  for (const { def, x, y } of parts) g.drawImage(images[def.sheet || 'props'], def.sx, def.sy, def.w, def.h, x + ox, y + oy, def.w, def.h);
  return c;
}

// Name a new pet. Resolves with the name (a suggested name if closed without one).
function askPetName(pet, picture, taken) {
  return new Promise((resolve) => {
    const free = pet.names.filter((n) => !taken.includes(n));
    const suggest = free[Math.floor(Math.random() * free.length)];
    const input = el('input', { class: 'dorm-name-input', type: 'text', maxlength: 12, value: suggest, 'aria-label': 'Pet name', autocomplete: 'off' });
    const err = el('p', { class: 'dorm-note' }, 'Up to 12 letters.');
    let done = false;
    const close = (name) => { if (done) return; done = true; forget(); overlay.remove(); resolve(name); };
    const finish = () => {
      const name = cleanPetName(input.value);
      if (!name) { err.textContent = 'Use letters only, up to 12.'; err.classList.add('dorm-poor'); return; }
      close(name);
    };
    const forget = openPopup(() => close(suggest));
    picture.className = 'dorm-thumb';
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
      el('div', { class: 'dialog' },
        el('h2', {}, pet.kind === 'fish' ? 'Name your fish' : `Name your ${pet.name.toLowerCase()}`),
        picture, input, err,
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: finish }, 'Welcome home!'))));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(); });
    document.body.append(overlay);
    setTimeout(() => { input.focus(); input.select(); }, 50);
  });
}

// room: the plain dorm map. images: the school's pictures, in the child's theme colour.
// tab: 'pets', 'wall', 'furniture' or 'petthings'. onDone(): back to the room.
export function showDormShop(child, { room, images, tab = 'pets', backdrop = null, onDone }) {
  applyTheme(child.theme);
  const spotOf = (id) => room.decor.find((s) => s.id === id);
  let owned = null; // a Set once loaded
  let failed = false;
  let stars = cachedStars(child.id);
  let dorm = dormOf(child);
  let working = false; // buying or saving
  let party = null; // what to celebrate next time the window is drawn: { pet: kind, name } or { bought, rare }
  let left = false;
  let sel = null; // the thing being tried: { pet } or { item }

  // The colour picked for each pet so far; one that lives here keeps its own for good.
  const picked = {};
  // A second cat or dog starts on a colour the first one is not.
  const colourOf = (pet) => {
    const home = petsOf(dorm)[pet.slot];
    if (home) return petColour(pet.kind, home.colour);
    if (picked[pet.slot]) return petColour(pet.kind, picked[pet.slot]);
    const first = pet.after && petColour(pet.kind, (petsOf(dorm)[pet.after] || {}).colour);
    return PET_COLOURS[pet.kind].find((c) => c !== first);
  };
  // 'Ginger cat', or 'Pink fish'.
  const petWords = (pet) => `${colourOf(pet).name} ${pet.kind === 'fish' ? 'fish' : pet.name.toLowerCase()}`;
  const has = (id) => Boolean(owned && owned.has(id));
  // A decoration the child has. The tester has won every streak prize (js/data/dorm.js, dormOf).
  const hasItem = (item) => has(decorShopId(item.id)) || Boolean(owned && item.streak && isTester(child.id));
  const isOut = (item) => dorm.spots[item.spot] === item.id;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Celebrating ----------
  // A new pet makes an entrance (the cat and dog run in, the budgie flies down, the fish drops in with
  // a splash, the guinea pig comes out of its house), then confetti and a banner with its name. A new
  // decoration gets confetti, twice as much for a rare one; one put back gets sparkles.
  function celebrate(joy, mine, at) {
    const here = () => !left && world === mine;
    const spot = { x: at.x - 1, y: at.y - 1, w: 2, h: 2 };
    if (joy.pet) {
      if (!calm && joy.pet === 'budgie') playFlap();
      if (!calm && joy.pet === 'fish') setTimeout(() => { if (here()) playSplash(); }, 900);
      setTimeout(() => {
        if (!here()) return;
        playTada();
        mine.burst(spot);
        sparkleBurst(frame);
        const banner = el('div', { class: 'ds-welcome', role: 'status' }, `Welcome home, ${joy.name}!`);
        frame.append(banner);
        setTimeout(() => banner.remove(), 3600);
      }, calm ? 0 : ARRIVE_MS);
      return;
    }
    playTada();
    sparkleBurst(frame);
    if (!joy.bought) { mine.sparkle(spot); return; }
    mine.burst(spot);
    if (joy.rare) setTimeout(() => { if (here()) { mine.burst(spot); sparkleBurst(frame); } }, 500);
  }

  // ---------- The window into the room ----------
  const view = el('canvas', { class: 'ds-view', role: 'img', 'aria-label': 'Your dorm' });
  const frame = el('div', { class: 'ds-window' }, view);
  let world = null;
  const eye = { x: 0, y: 0, tx: 0, ty: 0, set: false };
  function look(joy = null) {
    let shown = dorm;
    let at;
    if (sel.pet) {
      const kind = sel.pet.kind;
      if (!petsOf(dorm)[sel.pet.slot]) shown = addPet(dorm, sel.pet.slot, sel.pet.name, localDay(), colourOf(sel.pet).id);
      at = PET_VIEW[kind];
    } else {
      shown = placeItem(dorm, sel.item.id);
      const s = spotOf(sel.item.spot);
      at = { x: s.x + s.w / 2, y: s.y + s.h / 2 + (sel.item.legendary ? 0.5 : 0) };
    }
    eye.tx = at.x * TILE;
    eye.ty = at.y * TILE;
    if (!eye.set) { eye.x = eye.tx; eye.y = eye.ty; eye.set = true; }
    const still = furnish(room, shown);
    // Pets stay near where the window is looking.
    const near = [[0, 1], [-2, 1], [2, 1], [1, 2]].map(([dx, dy]) => ({ x: Math.floor(at.x) + dx, y: Math.floor(at.y) + dy }));
    // Looking at a pet: the other cats and dogs wait out of sight, so its colour is never mixed up with
    // a pet that lives here already, and it is in the middle of the window from the start.
    const middle = { x: Math.floor(at.x), y: Math.floor(at.y) };
    const inView = (n) => !sel.pet || n.kind !== 'pet' || n.place || n.id === `pet_${sel.pet.slot}`;
    if (world) world.stop();
    world = createWorld(view, images, {
      ...still, spots: [], daylight: false, twinkle: null,
      npcs: (still.npcs || []).filter(inView).map((n) => {
        if (!sel.pet || n.id !== `pet_${sel.pet.slot}`) return n;
        const enter = Boolean(joy && joy.pet && !calm);
        return n.place ? { ...n, enter } : { ...n, wander: near, ...(enter ? { enter, from: RUN_IN[n.species] } : { stay: true, from: middle }) };
      }),
    }, { tour: true, zoom: view.clientWidth > 380 ? 2 : sel.item && sel.item.legendary ? 1 : 1.5, entry: { x: Math.floor(at.x), y: Math.floor(at.y), dir: 'down' } });
    world.aim(eye.x, eye.y);
    if (joy) celebrate(joy, world, at);
  }
  function glide() {
    if (left) return;
    if (!view.isConnected) { stop(); return; }
    const k = calm ? 1 : 0.14;
    eye.x += (eye.tx - eye.x) * k;
    eye.y += (eye.ty - eye.y) * k;
    if (world) world.aim(eye.x, eye.y);
    requestAnimationFrame(glide);
  }
  function stop() { left = true; if (world) world.stop(); world = null; }

  // ---------- The menu ----------
  const starChip = el('span', { class: 'wd-stars', 'aria-label': 'Your stars' }, icon('star'), el('span', {}, String(stars)));
  const tabs = el('div', { class: 'wd-tabs', role: 'tablist' });
  const grid = el('div', { class: 'wd-grid ds-grid' });
  const badge = el('div', { class: 'wd-trying', hidden: true }, 'Trying it out');
  const plate = el('div', { class: 'wd-plate' });
  const dots = el('div', { class: 'wd-dots' });
  const action = el('button', { class: 'wd-btn wd-action' });
  const go = el('button', { class: 'wd-btn wd-go', onclick: () => leave(onDone) }, 'Done');
  const note = el('div', { class: 'wd-note' });

  function leave(then) { if (working || left) return; stop(); then(); }
  const say = (text) => note.replaceChildren(message(text));

  const listFor = (id) => (id === 'pets' ? PET_SLOTS.filter((p) => !p.after || petsOf(dorm)[p.after]) : DECOR.filter((d) => d.tab === id)
    .sort((a, b) => (a.streak || 0) - (b.streak || 0) || a.price - b.price)); // streak prizes last, by day

  // What to try first on a tab: the first thing not owned yet.
  function firstOn(id) {
    if (id === 'pets') return { pet: listFor('pets').find((p) => !petsOf(dorm)[p.slot]) || PET_SLOTS[0] };
    const all = listFor(id);
    return { item: all.find((d) => !d.streak && !hasItem(d)) || all[0] };
  }

  function drawTabs() {
    tabs.replaceChildren(...SHOP_TABS.map((t) => el('button', {
      class: 'wd-tab', role: 'tab', 'aria-selected': String(t.id === tab),
      onclick: () => { if (working) return; tab = t.id; note.replaceChildren(); sel = firstOn(tab); drawTabs(); drawGrid(); grid.scrollTop = 0; drawSide(); look(); },
    }, el('b', {}, t.icon), t.name)));
  }

  function drawStars() { starChip.lastChild.textContent = String(stars); }

  function tile(thing) {
    const pet = tab === 'pets';
    const id = pet ? petShopId(thing.slot) : decorShopId(thing.id);
    const mine = pet ? has(id) : hasItem(thing);
    const on = pet ? sel.pet === thing : sel.item === thing;
    let label;
    if (pet && petsOf(dorm)[thing.slot]) label = el('span', { class: 'wd-price wd-own' }, petsOf(dorm)[thing.slot].name);
    else if (!pet && mine && isOut(thing)) label = el('span', { class: 'wd-price wd-free' }, 'In my room');
    else if (mine) label = el('span', { class: 'wd-price wd-own' }, 'Owned');
    else if (thing.streak) label = el('span', { class: 'wd-price wd-day' }, `Day ${thing.streak} streak`);
    else label = el('span', { class: `wd-price${stars < thing.price ? ' wd-dear' : ''}` }, icon('star'), String(thing.price));
    let thumb;
    if (pet) { thumb = petPicture(thing.kind, images, colourOf(thing).id); thumb.className = 'wd-thumb'; } else thumb = decorPicture(thing, images);
    return el('button', {
      class: `wd-cell${on ? ' wd-on' : ''}${thing.rare || thing.streak ? ' wd-rare' : ''}${thing.legendary ? ' wd-legendary' : ''}`, 'aria-pressed': String(on),
      'aria-label': `${thing.title || thing.name}${mine ? '' : thing.streak ? `, won with a ${thing.streak} day streak` : `, ${thing.price} stars`}`,
      onclick: () => {
        if (working) return;
        note.replaceChildren();
        playPop();
        sel = pet ? { pet: thing } : { item: thing };
        drawGrid(); drawSide(); look();
        const now = grid.querySelector('.wd-on');
        if (now && !calm) now.classList.add('wd-pop');
      },
    },
      el('span', { class: `wd-corner ${mine ? 'wd-tick' : 'wd-lock'}` }, mine ? '✓' : '🔒'),
      thing.rare || thing.streak ? el('span', { class: 'wd-ribbon' }, thing.legendary ? 'Legendary' : thing.rare ? 'Rare' : 'Streak') : null,
      thumb, el('span', { class: 'wd-cname' }, thing.title || thing.name), label);
  }

  function drawGrid() {
    const at = grid.scrollTop;
    grid.replaceChildren(...listFor(tab).map(tile));
    grid.scrollTop = at;
  }

  // The badge, the name plate, the colour dots and the action button.
  function drawSide() {
    const thing = sel.pet || sel.item;
    const home = sel.pet && petsOf(dorm)[sel.pet.slot];
    const here = sel.item && isOut(sel.item);
    badge.hidden = Boolean(home || here);
    plate.textContent = home ? home.name : sel.pet ? petWords(sel.pet) : thing.name;
    // A pet not home yet: its colours.
    dots.replaceChildren(...(!sel.pet || home ? [] : PET_COLOURS[sel.pet.kind].map((c) => el('button', {
      class: `wd-dot${c === colourOf(sel.pet) ? ' wd-on' : ''}`, style: `background:${c.dot}`, 'aria-label': c.name, 'aria-pressed': String(c === colourOf(sel.pet)),
      onclick: () => { if (working) return; picked[sel.pet.slot] = c.id; playPop(); drawGrid(); drawSide(); look(); },
    }))));

    action.className = 'wd-btn wd-action';
    action.disabled = working;
    const set = (cls, onclick, ...what) => { action.classList.add(cls); action.onclick = onclick; action.replaceChildren(...what); };
    const id = sel.pet ? petShopId(sel.pet.slot) : decorShopId(sel.item.id);
    if (home) set('wd-done', () => {}, 'Lives here ✓');
    else if (!owned) set('wd-need', () => {}, failed ? 'Shop closed' : 'Opening...');
    else if (sel.pet ? has(id) : hasItem(sel.item)) {
      if (sel.pet) set('wd-equip', () => run(bringHome), 'Bring home');
      else if (here) set('wd-equip', () => run(() => put(false)), 'Put away');
      else set('wd-equip', () => run(() => put(true)), 'Put back');
    } else if (thing.streak) set('wd-win', () => {}, `Win it on day ${thing.streak}`);
    else if (stars < thing.price) set('wd-need', () => {}, `Need ${thing.price - stars} more `, icon('star'));
    else set('wd-buy', () => run(buy), 'Buy ', icon('star'), ` ${thing.price}`);
  }

  // One thing at a time: nothing else can be tapped while buying or saving.
  async function run(job) {
    if (working || left) return;
    working = true;
    note.replaceChildren();
    try { await job(); } finally {
      working = false;
      if (!left) { drawStars(); drawGrid(); drawSide(); look(party); }
      party = null;
    }
  }

  async function buy() {
    const thing = sel.pet || sel.item;
    const yes = await confirmBox({ title: `Buy the ${sel.pet ? petWords(sel.pet).toLowerCase() : thing.name.toLowerCase()}?`, text: `This costs ${thing.price} stars. You have ${stars}.`, confirmLabel: 'Buy', cancelLabel: 'Not now' });
    if (!yes) return;
    const id = sel.pet ? petShopId(sel.pet.slot) : decorShopId(sel.item.id);
    action.disabled = true;
    const before = stars;
    try {
      stars = await buyItem(child.id, { id, price: thing.price });
    } catch (e) {
      say(e && e.message === 'not_enough' ? 'Not enough stars yet.' : 'Could not buy it. Check the internet connection.');
      return;
    }
    owned.add(id);
    flyStars(starChip, grid.querySelector('.wd-on'), before, stars);
    await wait(starsLand());
    if (left) return;
    drawGrid();
    // Straight into the room.
    if (sel.pet) await bringHome(); else await put(true, true);
  }

  async function keep(next) {
    try {
      await saveDorm(child, next);
      dorm = dormOf(child);
      return true;
    } catch (e) {
      say(e.message === 'needs_patch'
        ? 'The dorm needs a quick update from a grown-up first. Anything you bought is safe.'
        : 'Could not save just now. Check the internet connection and try again. Anything you bought is safe.');
      return false;
    }
  }

  async function put(out, bought = false) {
    if (!await keep(placeItem(dorm, sel.item.id, out))) return;
    // The tester sees the big moment here, without a 100 day streak.
    if (out && sel.item.legendary && isTester(child.id)) await showLegendary(images);
    if (out) party = { bought, rare: Boolean(sel.item.rare) }; else playPop();
  }

  async function bringHome() {
    const pet = sel.pet;
    const name = await askPetName(pet, petPicture(pet.kind, images, colourOf(pet).id), Object.values(petsOf(dorm)).map((p) => p.name));
    if (await keep(addPet(dorm, pet.slot, name, localDay(), colourOf(pet).id))) party = { pet: pet.kind, name };
  }

  // ---------- Putting it together ----------
  sel = firstOn(tab);
  show(backTo(el('div', { class: 'wd ds' },
    el('div', { class: 'wd-backdrop', style: backdrop ? `background-image:url(${backdrop})` : '' }),
    el('button', { class: 'icon-btn wd-back', 'aria-label': 'Back', onclick: () => leave(onDone) }, '‹'),
    el('div', { class: 'wd-wrap' },
      el('div', { class: 'wd-left' }, badge, frame, dots, plate),
      el('div', { class: 'wd-panel' },
        el('div', { class: 'wd-head' }, el('h1', {}, 'Dorm shop'), starChip),
        tabs, grid, note,
        el('div', { class: 'wd-foot' }, action, go)))), () => leave(onDone)));
  drawTabs();
  drawGrid();
  drawSide();
  look();
  requestAnimationFrame(glide);
  Promise.all([getOwnedItemIds(child.id), getStarBalance(child.id)]).then(([ids, n]) => {
    if (left) return;
    owned = ids;
    stars = n;
    // Now that it is known what is owned, start on something new (unless something was tapped already).
    const first = firstOn(tab);
    if (!touched) sel = first;
    drawStars(); drawGrid(); drawSide(); look();
  }).catch(() => {
    failed = true;
    if (!left) { say('The shop could not be opened just now. Check the internet connection and try again.'); drawSide(); }
  });
  let touched = false;
  grid.addEventListener('click', () => { touched = true; }, { once: true });
  tabs.addEventListener('click', () => { touched = true; }, { once: true });
  if (window.__worldTest) window.__shop = { eye, npcs: () => world && world.npcs() };
}
