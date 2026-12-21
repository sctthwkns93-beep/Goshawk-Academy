// The Wardrobe: the big gold mirror on the left showing the character, a game style menu on the
// right (tabs, a grid of styles, Equip or Buy, Let's go!), over a frosted picture of the bathroom.
// Used twice: the first time "Make your character" (before the school, first Play) and the
// Wardrobe at the bathroom mirror. Tapping a style tries it on; Equip keeps a free or owned one;
// Buy (after a confirm box) spends stars. Let's go! saves, putting back anything tried on but
// not bought. Saved in the child's avatar as avatar.character. Prices: js/data/wardrobe.js.
// The fun (D3): the character breathes, turns to face you when trying something on, spins with
// sparkles and a ta-da when something is equipped; stars fly into a bought item with a coin
// jingle; tiles pop when tapped; the mirror shows a faint reflection with light sweeping across;
// steam drifts over the frosted room. All of it is skipped when the device asks for less motion.
// Colour tab (E2): the theme colour, saved as avatar.accent. On that tab the character holds a
// fishing rod whose handle shows the colour being tried.
import { el, show, backTo, confirmBox, message } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { saveAvatar, getOwnedItemIds } from '../data/avatar.js';
import { cachedStars, getStarBalance, buyItem } from '../data/rewards.js';
import { CATEGORIES, FREE_OUTFIT, price, isOwned, isRare, shopItem, styleName } from '../data/wardrobe.js';
import { playTada, playCoins } from '../engine/sounds.js';
import { characterOf, characterSheets, characterPreview, partColour } from '../world/character.js';
import { accentOf, accentShades, drawRod } from '../data/accent.js';
import { checkBadges } from '../data/badge-check.js';
import { showNewBadges } from './badge-popup.js';

const BACKDROP = 'img/world/bathroom-backdrop.jpg';

// Where the fishing rod sits for each way the character faces (index = turn: right, up, left,
// down), in the 32 x 32 mirror canvas. hx, hy is the hand; tx, ty the rod tip. Facing away, the
// rod is drawn behind the character.
const ROD_POSE = [
  { hx: 20, hy: 25, tx: 28, ty: 7 },
  { hx: 10, hy: 24, tx: 4, ty: 4, behind: true },
  { hx: 11, hy: 25, tx: 3, ty: 7 },
  { hx: 23, hy: 24, tx: 28, ty: 4 },
];

// A Colour tab tile: a round pixel blob of the colour (warm wood for Original).
function colourThumb(canvas, key) {
  const x = canvas.getContext('2d');
  const s = accentShades(key);
  for (let y = 0; y < 32; y++) {
    for (let i = 0; i < 16; i++) {
      const d = Math.hypot(i - 7.5, y - 17.5);
      if (d < 7.5) {
        x.fillStyle = s ? (d < 5.5 ? s.base : s.dark) : (d < 5.5 ? '#c98f4f' : '#8a5e36');
        x.fillRect(i, y, 1, 1);
      }
    }
  }
  if (s) { x.fillStyle = s.light; x.fillRect(4, 13, 2, 2); }
  else { x.fillStyle = '#e0aa64'; x.fillRect(4, 13, 2, 2); }
}

export function showWardrobe(child, { first = false, backdrop = null, onDone, onBack }) {
  applyTheme(child.theme);
  let owned = new Set();
  let stars = cachedStars(child.id);
  // wearing: what the child has on (saved by Let's go!). trying: what the mirror shows.
  // The look also carries the theme colour (look.accent), saved separately as avatar.accent.
  let wearing = { ...characterOf(child), accent: accentOf(child) };
  if (first && wearing.outfit[0] !== FREE_OUTFIT) wearing = { ...wearing, outfit: [FREE_OUTFIT, wearing.outfit[1] || 1] };
  let trying = wearing;
  let cat = CATEGORIES[0];
  let turn = 3; // facing down
  let sheets = null;
  let drawn = 0;

  // Anything tried on but not owned goes back to what the child is wearing.
  const keepable = (look) => {
    let out = look;
    for (const c of CATEGORIES) {
      if (!isOwned(owned, c.key, c.get(look))) out = c.set(out, c.get(wearing), c.colourOf && c.colourOf(wearing));
    }
    return out;
  };

  // ---------- The mirror ----------
  // 32 pixels wide: the character in the middle 16, room either side for the fishing rod.
  const stage = el('canvas', { class: 'wd-char', width: 32, height: 32, role: 'img', 'aria-label': 'Your character. Tap to turn round.' });
  const g = stage.getContext('2d');
  const trialBadge = el('div', { class: 'wd-trying', hidden: true }, 'Trying on');
  const dots = el('div', { class: 'wd-dots' });
  const mirror = el('button', { class: 'wd-mirror', 'aria-label': 'Turn round', onclick: () => { turn = (turn + 1) % 4; } },
    el('span', { class: 'wd-reflect', style: `background-image:url(${backdrop || BACKDROP})` }),
    el('span', { class: 'wd-sweep' }), el('span', { class: 'wd-glass' }), stage,
    el('span', { class: 'wd-spark s1' }, '✦'), el('span', { class: 'wd-spark s2' }, '✦'), el('span', { class: 'wd-spark s3' }, '✦'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Turn to face the child for a moment and hop (a new thing tried on).
  function peek() {
    turn = 3;
    if (still) return;
    stage.classList.remove('wd-peek');
    void stage.offsetWidth;
    stage.classList.add('wd-peek');
  }

  // Equip moment: a quick spin, a burst of sparkles and a ta-da.
  function celebrate() {
    playTada();
    if (still) return;
    [0, 1, 2, 3, 0, 1, 2, 3].forEach((d, i) => setTimeout(() => { turn = d; }, i * 70));
    setTimeout(() => { turn = 3; }, 600);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const s = el('span', { class: 'wd-burst', style: `--dx:${Math.round(Math.cos(a) * 120)}px;--dy:${Math.round(Math.sin(a) * 140)}px;animation-delay:${(i % 3) * 40}ms` }, i % 2 ? '✦' : '★');
      mirror.append(s);
      setTimeout(() => s.remove(), 1000);
    }
  }

  // Buy moment: stars fly from the star counter into the item while the counter ticks down.
  function flyStars(target, from, to) {
    playCoins();
    const steps = 12;
    for (let i = 1; i <= steps; i++) setTimeout(() => { starChip.lastChild.textContent = String(Math.round(from + ((to - from) * i) / steps)); }, i * 50);
    if (still || !target) return;
    const a = starChip.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    for (let i = 0; i < 7; i++) {
      const s = el('span', { class: 'wd-fly' }, icon('star'));
      s.style.left = `${a.left + a.width / 2 - 12}px`;
      s.style.top = `${a.top + a.height / 2 - 12}px`;
      document.body.append(s);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const bend = (i - 3) * 18;
      s.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx / 2 + bend}px, ${dy / 2 - 60}px) scale(1.3)`, opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0.2 },
      ], { duration: 650, delay: i * 60, easing: 'ease-in', fill: 'forwards' }).onfinish = () => s.remove();
    }
  }

  const loop = (t) => {
    if (!stage.isConnected && drawn > 0) return;
    if (sheets) {
      g.clearRect(0, 0, 32, 32);
      const rod = cat.key === 'colour' ? ROD_POSE[turn] : null;
      if (rod && rod.behind) drawRod(g, { ...rod, key: trying.accent, line: 8, grip: 6 });
      g.drawImage(sheets.idle, (turn * 6 + (Math.floor(t / 160) % 6)) * 16, 0, 16, 32, 8, 0, 16, 32);
      if (rod && !rod.behind) drawRod(g, { ...rod, key: trying.accent, line: 8, grip: 6 });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  async function redraw() {
    const n = ++drawn;
    const s = await characterSheets(trying).catch(() => null);
    if (n === drawn && s) sheets = s;
  }

  // ---------- The menu ----------
  const starChip = el('span', { class: 'wd-stars', 'aria-label': 'Your stars' }, icon('star'), el('span', {}, String(stars)));
  const tabs = el('div', { class: 'wd-tabs', role: 'tablist' });
  const grid = el('div', { class: 'wd-grid' });
  const action = el('button', { class: 'wd-btn wd-action' });
  const go = el('button', { class: 'wd-btn wd-go', onclick: finish }, "Let's go!");
  const note = el('div', { class: 'wd-note' });

  function drawStars() { starChip.lastChild.textContent = String(stars); }

  function drawTabs() {
    tabs.replaceChildren(...CATEGORIES.map((c) => el('button', {
      class: 'wd-tab', role: 'tab', 'aria-selected': String(c === cat),
      onclick: () => { cat = c; if (c.key === 'colour') turn = 3; drawTabs(); drawGrid(); drawSide(); },
    }, el('b', {}, c.icon), c.label)));
  }

  function label(style) {
    const p = price(cat.key, style);
    if (p === 0) return el('span', { class: 'wd-price wd-free' }, 'Free');
    if (owned.has(shopItem(cat.key, style).id)) return el('span', { class: 'wd-price wd-own' }, 'Owned');
    return el('span', { class: `wd-price${stars < p ? ' wd-dear' : ''}` }, icon('star'), String(p));
  }

  // The newly chosen tile does a small gold bounce.
  function pop() {
    if (still) return;
    const on = grid.querySelector('.wd-on');
    if (on) { on.classList.remove('wd-pop'); void on.offsetWidth; on.classList.add('wd-pop'); }
  }

  // The grid is built once per tab (and when stars or owned items change). Choosing a tile or a
  // colour dot only changes the mirror and moves the gold frame, so the menu stays smooth.
  // Tiles run cheapest first (Free, then 50, 100, 200, 500), keeping the pack order within a price.
  function drawGrid() {
    const on = cat.get(trying);
    const list = [...cat.styles].sort((a, b) => price(cat.key, a) - price(cat.key, b));
    grid.replaceChildren(...list.map((style) => {
      const thumb = el('canvas', { class: 'wd-thumb', width: 16, height: 32 });
      if (cat.key === 'colour') colourThumb(thumb, style);
      else characterPreview(cat.set(trying, style)).then((pic) => thumb.getContext('2d').drawImage(pic, 0, 0)).catch(() => {});
      const p = price(cat.key, style);
      const mine = isOwned(owned, cat.key, style);
      return el('button', {
        class: `wd-cell${style === on ? ' wd-on' : ''}${isRare(cat.key, style) ? ' wd-rare' : ''}`, 'aria-pressed': String(style === on), 'data-style': String(style),
        'aria-label': `${styleName(cat.key, style)}${p && !mine ? `, ${p} stars` : ''}`,
        onclick: () => { trying = cat.set(trying, style); peek(); redraw(); markOn(); drawSide(); pop(); },
      },
        p > 0 ? el('span', { class: `wd-corner ${mine ? 'wd-tick' : 'wd-lock'}` }, mine ? '✓' : '🔒') : null,
        isRare(cat.key, style) ? el('span', { class: 'wd-ribbon' }, 'Rare') : null,
        thumb, cat.key === 'colour' ? el('span', { class: 'wd-cname' }, styleName('colour', style)) : null, label(style));
    }));
  }

  // Move the gold frame to the tile being tried, without rebuilding the grid.
  function markOn() {
    const on = String(cat.get(trying));
    for (const cell of grid.children) {
      const yes = cell.dataset.style === on;
      cell.classList.toggle('wd-on', yes);
      cell.classList.remove('wd-pop');
      cell.setAttribute('aria-pressed', String(yes));
    }
  }

  // Colour dots under the mirror, the Trying on badge and the action button.
  function drawSide() {
    const style = cat.get(trying);
    const cols = cat.colours(style);
    dots.replaceChildren(...(cols && cols.length > 1 ? cols.map((col) => {
      const dot = el('button', {
        class: `wd-dot${cat.colourOf(trying) === col ? ' wd-on' : ''}`, 'aria-label': `Colour ${col}`,
        onclick: () => { trying = cat.set(trying, style, col); peek(); redraw(); drawSide(); },
      });
      partColour(cat.key, style, col, cols[0] === col ? cols[1] : cols[0]).then((c) => { dot.style.background = c; });
      return dot;
    }) : []));
    const mine = isOwned(owned, cat.key, style);
    trialBadge.hidden = mine;
    const same = cat.get(wearing) === style && (!cat.colourOf || cat.colourOf(wearing) === cat.colourOf(trying));
    action.className = 'wd-btn wd-action';
    if (mine) {
      action.textContent = same ? 'Equipped ✓' : 'Equip';
      action.classList.add(same ? 'wd-done' : 'wd-equip');
      action.onclick = () => { if (!same) celebrate(); wearing = keepable(trying); drawSide(); };
    } else {
      const p = price(cat.key, style);
      if (stars < p) {
        action.replaceChildren(`Need ${p - stars} more `, icon('star'));
        action.classList.add('wd-need');
        action.onclick = () => {};
      } else {
        action.replaceChildren('Buy ', icon('star'), ` ${p}`);
        action.classList.add('wd-buy');
        action.onclick = () => buy(style);
      }
    }
  }

  async function buy(style) {
    const p = price(cat.key, style);
    const yes = await confirmBox({ title: `Buy ${styleName(cat.key, style)}?`, text: `This costs ${p} stars. You have ${stars}.`, confirmLabel: 'Buy', cancelLabel: 'Not now' });
    if (!yes) return;
    note.replaceChildren();
    try {
      const before = stars;
      stars = await buyItem(child.id, shopItem(cat.key, style));
      owned.add(shopItem(cat.key, style).id);
      wearing = keepable(trying);
      flyStars(grid.querySelector('.wd-on'), before, stars);
      setTimeout(() => { drawGrid(); drawSide(); celebrate(); }, still ? 0 : 800);
    } catch (e) {
      note.replaceChildren(message(e && e.message === 'not_enough' ? 'Not enough stars yet.' : 'Could not buy it. Check the internet connection.'));
    }
  }

  async function finish() {
    go.disabled = true;
    note.replaceChildren();
    const { accent, ...look } = keepable(trying);
    const avatar = { ...(child.avatar || {}), character: look, accent };
    try {
      await saveAvatar(child.id, avatar);
      child.avatar = avatar;
      onDone(look);
      // New look and Fully dressed badges (shown over the school once it is back).
      checkBadges(child).then((fresh) => { if (fresh.length) showNewBadges(fresh); }).catch(() => {});
    } catch {
      go.disabled = false;
      note.replaceChildren(message('Could not save. Check the internet connection and try again.'));
    }
  }

  const name = (child.nickname || '').trim();
  show(backTo(el('div', { class: 'wd' },
    el('div', { class: 'wd-backdrop', style: `background-image:url(${backdrop || BACKDROP})` }),
    el('div', { class: 'wd-steam', 'aria-hidden': 'true' }, ...[1, 2, 3, 4, 5, 6, 7].map((i) => el('span', { class: `p${i}` }))),
    onBack ? el('button', { class: 'icon-btn wd-back', 'aria-label': 'Back', onclick: onBack }, '‹') : null,
    el('div', { class: 'wd-wrap' },
      el('div', { class: 'wd-left' }, trialBadge, mirror, dots,
        name ? el('div', { class: 'wd-plate' }, name) : null,
        el('p', { class: 'wd-hint' }, 'Tap me to turn round')),
      el('div', { class: 'wd-panel' },
        el('div', { class: 'wd-head' }, el('h1', {}, first ? 'Make your character' : 'Wardrobe'), starChip),
        tabs, grid, note,
        el('div', { class: 'wd-foot' }, action, go)))), onBack || null));

  drawTabs();
  drawGrid();
  drawSide();
  redraw();
  getOwnedItemIds(child.id).then((ids) => { owned = ids; drawGrid(); drawSide(); }).catch(() => {});
  getStarBalance(child.id).then((n) => { stars = n; drawStars(); drawGrid(); drawSide(); }).catch(() => {});
}
