// The fishing game: a plaza mini game on the atrium pond (see app/fishing-game-brief.md).
// Tap to cast, wait for the float to dip under the water, tap again to hook the fish, then
// hold to keep the fish inside the green reel bar until the catch meter fills (19 Dec 2026).
// A 60 second round; the clock stops while reeling and while a catch is shown (26 Dec 2026). Fish are
// always thrown back; now and then a school supply comes up. Stars and leaderboard as in the arcade games.
import { el, show, backTo, confirmBox, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { loadImages, WALKER } from '../world/sprites.js';
import { characterOf, characterSheets } from '../world/character.js';
import { playCorrect } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { accentOf, accentShades, handleShades } from '../data/accent.js';
import { tintImages } from '../world/accent-tint.js';
import { localDay } from '../data/progress.js';
import { getFishingFinds, readFishRecords, noteCatch, readRounds, mostFish, biggestFish, biggest, FISHING_ACTIVITY } from '../data/fishing.js';
import { openAlbumFor } from './album.js';
import { openTackleBox } from './tackle-box.js';
import { chosenTackle } from '../data/tackle.js';
import { getOwnedItemIds } from '../data/avatar.js';
import { tackleItem, tackleSprite } from '../content/tackle.js';
import { FISHING, pickCatch, withArticle, newReel, stepReel, reelLevelOf } from '../content/fishing.js';
import { FISH, SUPPLIES, fishSprite, supplySprite, spriteUrl } from '../content/fishing-art.js';

const PACK_SHEET = 'img/fishing/pack.png';
const PACK = { rod_blue: 0, rod_orange: 1, rod_red: 2, bucket: 3, cellW: 32, cellH: 40 };

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load ' + src));
    img.src = src;
  });
}

// A dark silhouette of a fish, for the fish seen swimming under the water.
const shadows = new Map();
function shadowOf(id) {
  if (!shadows.has(id)) {
    const src = fishSprite(id);
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#1c4f7a';
    x.fillRect(0, 0, c.width, c.height);
    shadows.set(id, c);
  }
  return shadows.get(id);
}

// The pond is drawn with this many screen dots to each scene pixel, so small fish keep their detail.
const FINE = 2;
// How big a fish is drawn on the pond, in scene pixels per picture pixel. On the reel bar all are half size.
const pondSize = (id) => ((FISH.find((f) => f.id === id) || {}).small ? 0.5 : 1);
const REEL_SIZE = 0.5;

const fishName = (id) => (FISH.find((f) => f.id === id) || { name: 'Fish' }).name;
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const rand = (a, b) => a + Math.random() * (b - a);

async function playFishingNow(child, { onExit, found = new Set(), records = null, rng = Math.random, settings = {} }) {
  const S = { ...FISHING, ...settings };
  const accent = accentOf(child);
  const handle = handleShades(accent).base;
  const floatColour = accentShades(accent) ? accentShades(accent).base : '#e4572e';
  const loading = showLoading(onExit);
  let images, pack;
  let family, rounds; // rounds: null when they could not be read (offline): no leaderboard, the game still runs
  let owned = null; // ids of everything bought, or null when it could not be read (free tackle only)
  let recordsKnown = false; // false when the earlier catches could not be read (offline)
  try {
    let saved;
    let look;
    let past;
    [images, pack, saved, look, past, owned] = await Promise.all([loadImages(), loadImage(PACK_SHEET), getFishingFinds(child.id),
      characterSheets(characterOf(child)).catch(() => null), records ? Promise.resolve(records) : readFishRecords(child.id).catch(() => null),
      getOwnedItemIds(child.id).catch(() => null)]);
    recordsKnown = !!past;
    records = past || new Map(); // kept between rounds so the album is up to date without asking again
    if (look) images = { ...images, idle: look.idle, run: look.run };
    images = tintImages(images, accentOf(child));
    saved.forEach((_, id) => found.add(id)); // supplies found on earlier visits
    family = await familyOf(child);
    rounds = await readRounds(family.map((c) => c.id)).catch(() => null);
  } catch {
    if (document.body.contains(loading)) loading.querySelector('.bar-note').textContent = 'Could not load the pond. Check the internet connection.';
    return;
  }
  if (!document.body.contains(loading)) return; // Went back while it was loading.

  const mine = rounds ? rounds.filter((r) => r.childId === child.id) : [];
  const best = mostFish(mine);
  const weekBest = rounds ? mostFish(thisWeek(rounds)) : null;

  // The rod and bait in use (changed in the Tackle box before a go).
  const tackle = chosenTackle(child.id, owned || new Set());
  const rod = () => tackleItem('rod', tackle.rod);
  const bait = () => tackleItem('bait', tackle.bait);

  // ---- State ----
  // intro, ready, casting, waiting, bite, reel, result, popup
  let state = 'intro';
  let stateT = 0; // game milliseconds in this state
  let timeLeft = S.roundSeconds * 1000;
  let paused = false;
  let over = false;
  let ending = false; // time ran out: finish after the cast in progress
  let gameClock = 0;
  let waitMs = 2000;
  let target = { x: 0.5, y: 0.4 }; // where the float lands, 0..1 across the water
  let pending = null; // what the current bite will bring up
  let resultKind = 'miss'; // 'miss' | 'fish' | 'supply'
  let visitor = null; // the fish that comes to bite
  let reel = null; // the reel bar while a fish is on the line (see stepReel)
  const presses = new Set(); // fingers (pointer ids) holding down on the pond
  let keyHold = false; // Space or Enter held down while reeling
  const holding = () => presses.size > 0 || keyHold;
  let rings = [];
  let ringClock = 0;
  const caught = [];
  const supplies = []; // supplies found this round (ids, new ones only)
  const foundAt = {}; // supply id to the time it was found this round
  let casts = 0;
  let misses = 0;
  const sessionId = newId();
  let startedAt = null; // set when the child presses Start fishing
  let roundSaved = false;

  // Fish swimming about under the water for atmosphere (positions across the water, 0..1).
  const background = FISH.filter((f) => !f.rare).sort(() => Math.random() - 0.5);
  const swimmers = Array.from({ length: 6 }, (_, i) => ({
    id: background[i % background.length].id,
    x: Math.random(),
    y: 0.12 + Math.random() * 0.76,
    dir: Math.random() < 0.5 ? -1 : 1,
    speed: 0.02 + Math.random() * 0.03,
  }));

  // ---- Screen ----
  const countEl = el('span', { class: 'round-score' }, '0 caught');
  const clock = el('span', { class: 'activity-count' }, `${S.roundSeconds}s`);
  const fill = el('span', { class: 'time-fill' });
  const status = el('p', { class: 'fishing-status', role: 'status', 'aria-live': 'polite' }, '');
  const canvas = el('canvas', { class: 'fishing-canvas', 'aria-label': 'The pond. Tap to cast your line.' });
  const castBtn = el('button', { class: 'btn fishing-cast', hidden: true }, 'Cast');

  // The collection album at its fish page, with this visit's catches included.
  // Opens at the page of the last fish caught.
  const lastPage = () => { const c = caught.filter((g) => g.kind === 'fish').pop(); return c ? c.fish.page : 'fish'; };
  const openAlbum = () => openAlbumFor(child, { startPage: lastPage(), found, records: recordsKnown ? records : null, images });

  // The family leaderboard, two boards: most fish in one go, and the biggest fish.
  const boardGoes = () => (rounds || []).flatMap((r) => [{ ...r, level: 'most' }, { ...r, level: 'big' }]);
  const pickBoard = (list) => (list.length && list[0].level === 'big' ? biggestFish(list) : mostFish(list));
  const boardText = (r) => (r.level === 'big' ? `${fishName(r.big)}, ${r.cm} cm` : `${r.fish} fish`);
  const showBoard = () => showLeaderboard({ child, family, goes: boardGoes(), pickBest: pickBoard, text: boardText, none: 'No fish yet',
    levels: [{ key: 'most', name: 'Most fish' }, { key: 'big', name: 'Biggest fish' }], level: 'most' });

  const intro = gameIntro({
    className: 'fishing-intro', title: 'Go fishing', family, goes: rounds, pickBest: mostFish, text: (r) => `${r.fish} fish`,
    lines: [
      ['fishing.intro.1', 'Tap to cast. When the float dips under, tap again to hook the fish.'],
      ['fishing.intro.2', 'Hold to lift the green bar, let go to drop it. Keep the fish inside until the meter is full.'],
      ['fishing.intro.3', `You have ${S.roundSeconds} seconds. The clock stops while you reel.`],
    ],
    best: best ? `Your most in one go: ${best.fish} fish` : null,
    start: 'Start fishing', onStart: begin, openBoard: () => showBoard(),
  });
  // Two buttons under Start: the Tackle box (showing the rod and bait in use) and the album.
  const tackleBtn = el('button', { class: 'btn btn-ghost', onclick: () => openTackleBox(child, { owned, chosen: tackle, onClose: showTackle }) });
  function showTackle() {
    const pic = (kind, t) => el('img', { alt: '', src: spriteUrl(tackleSprite(kind, t), 3) });
    tackleBtn.replaceChildren(pic('rod', rod()), pic('bait', bait()), 'Tackle box');
  }
  showTackle();
  intro.querySelector('.arcade-start').after(el('div', { class: 'fishing-intro-row' },
    tackleBtn, el('button', { class: 'btn btn-ghost', onclick: () => openAlbum() }, 'Album')));

  const stage = el('div', { class: 'fishing-stage' }, canvas, castBtn, intro);
  const node = backTo(el('div', { class: 'screen activity fishing' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, countEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body fishing-body' },
      el('div', { class: 'time-bar' }, fill),
      status,
      stage)), exit);
  show(node);

  // ---- Layout (a small pixel scene, scaled up with sharp pixels) ----
  const ctx = canvas.getContext('2d');
  let lw = 0, lh = 0, waterH = 0, feetY = 0, cx = 0, tip = { x: 0, y: 0 };
  let sizeKey = '';

  function layout() {
    const w = stage.clientWidth || 360, h = stage.clientHeight || 480;
    const key = `${w}x${h}`;
    if (key === sizeKey) return;
    sizeKey = key;
    const scale = Math.max(3, Math.min(8, Math.floor(Math.min(w, h) / 110)));
    lw = Math.max(80, Math.round(w / scale));
    lh = Math.max(110, Math.round(h / scale));
    canvas.width = lw * FINE;
    canvas.height = lh * FINE;
    waterH = Math.round(lh * 0.68);
    feetY = waterH + 16;
    cx = Math.round(lw / 2);
    tip = { x: cx + 17, y: feetY - 36 };
  }

  // Where the float is, in scene pixels.
  const floatPos = () => ({ x: Math.round(8 + target.x * (lw - 16)), y: Math.round(18 + target.y * (waterH - 34)) });

  // ---- Flow ----
  function setState(next) { state = next; stateT = 0; }
  function say(text) { status.textContent = text || '\u00a0'; status.classList.toggle('quiet', !text); }

  function begin() {
    startedAt = new Date();
    intro.remove();
    setState('ready');
    castBtn.hidden = false;
    castBtn.textContent = 'Cast';
    say('Tap to cast');
  }

  function cast() {
    casts += 1;
    target = { x: rand(0.15, 0.6), y: rand(0.22, 0.78) }; // left of the reel bar
    pending = pickCatch(found, rng, { ...S, rareBoost: bait().rare || 1 });
    waitMs = rand(S.waitMs[0], S.waitMs[1]) * (bait().wait || 1);
    const f = floatPos();
    const fromLeft = f.x > lw / 2;
    // The fish that will bite: it swims in from the nearer side while the child waits.
    visitor = {
      id: pending.kind === 'fish' ? pending.fish.id : 'minnow',
      x0: fromLeft ? -22 : lw + 22,
      y: f.y + rand(-3, 3),
      dir: fromLeft ? 1 : -1,
    };
    setState('casting');
    castBtn.textContent = 'Wait for it';
    say('');
  }

  // Hooked: the reel bar appears and the fight begins.
  function startReel() {
    visitor = null;
    reel = newReel(reelLevelOf(pending), Math.random, rod());
    setState('reel');
    castBtn.textContent = 'Hold to reel';
    say(pending.kind === 'supply' ? 'Something heavy! Hold to reel it in' : 'Hold to lift the bar. Keep the fish inside it!');
  }

  function hook() {
    const got = pending;
    pending = null;
    visitor = null;
    reel = null;
    resultKind = got.kind;
    if (got.kind === 'fish') got.record = noteCatch(records, got.fish.id, got.cm); // 'new', 'record' or null
    caught.push(got);
    countEl.textContent = `${caught.length} caught`;
    playCorrect();
    say('');
    if (got.kind === 'supply' && got.isNew) {
      found.add(got.supply.id);
      supplies.push(got.supply.id);
      foundAt[got.supply.id] = new Date().toISOString();
    }
    rings.push({ x: floatPos().x, y: floatPos().y, age: 0, max: 900 });
    setState('result');
    castBtn.textContent = 'Nice!';
  }

  function miss(message) {
    misses += 1;
    resultKind = 'miss';
    pending = null;
    visitor = null;
    reel = null;
    say(message);
    setState('result');
    castBtn.textContent = 'Oh well';
  }

  // The child tapped the pond or the button.
  function tap() {
    if (over || paused) return;
    if (state === 'ready' && !ending) cast();
    else if (state === 'casting' || state === 'waiting') miss('Too soon! The fish swam off.');
    else if (state === 'bite') startReel();
    // While reeling, holding is read from the pointer listeners below.
  }

  // After a result: the next cast, or the end if time ran out.
  function afterResult() {
    if (ending || timeLeft <= 0) { finish(); return; }
    setState('ready');
    castBtn.textContent = 'Cast';
    say('Tap to cast');
  }

  // Shows what was caught, big and clear. The clock stays paused until the child carries on.
  function showCatchPopup(got) {
    paused = true;
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); paused = false; afterResult(); };
    const forget = openPopup(close);
    const isFish = got.kind === 'fish';
    const name = isFish ? got.fish.name.toLowerCase() : got.supply.name;
    const picture = isFish ? fishSprite(got.fish.id) : supplySprite(got.supply.id);
    let heading, text, button;
    if (isFish && got.fish.rare) {
      heading = `Wow! You caught ${withArticle(name)}!`;
      text = `It is ${got.cm} cm long, one of the rarest fish in the pond. ${got.record === 'record' ? '' : 'A new fish for your album! '}Back it goes, shining all the way.`;
      button = 'Throw it back';
    } else if (isFish) {
      heading = `You caught ${withArticle(name)}!`;
      text = `It is ${got.cm} cm long. Into the pond it goes. Keep fishing!`;
      if (got.record === 'new') text = `It is ${got.cm} cm long. A new fish for your album!`;
      else if (got.record === 'record') text = `It is ${got.cm} cm long. Your biggest ${name} yet.`;
      button = 'Throw it back';
    } else if (got.isNew) {
      heading = `You found ${withArticle(name)}!`;
      text = 'It is a new school supply for your album.';
      button = 'Brilliant';
    } else {
      heading = `${capital(withArticle(name))} again!`;
      text = 'You already have one of these. Keep fishing for the others.';
      button = 'OK';
    }
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
      el('div', { class: 'dialog centre-text' },
        isFish && got.record ? el('p', { class: 'fishing-record' }, got.record === 'new' ? 'New fish!' : 'New record!') : null,
        el('h2', {}, heading),
        el('img', { class: 'fishing-find', alt: name, src: spriteUrl(picture, 8), style: isFish ? `width:${picture.width * (got.fish.small ? 4 : 6)}px` : '' }),
        el('p', {}, text),
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, button))));
    document.body.append(overlay);
  }

  // ---- Frame loop ----
  let last = performance.now();
  function frame(now) {
    if (over) { stopListening(); return; }
    if (!document.body.contains(stage)) { over = true; stopListening(); return; } // Left the screen another way.
    const dt = Math.min(100, now - last); // a pause (app in the background) does not eat the clock
    last = now;
    layout();
    if (!paused) update(dt);
    render();
    requestAnimationFrame(frame);
  }

  function update(dt) {
    gameClock += dt;
    // Fish under the water drift about all the time.
    for (const s of swimmers) {
      s.x += s.dir * s.speed * (dt / 1000);
      if (s.x > 1.2) { s.x = -0.2; s.y = 0.12 + Math.random() * 0.76; }
      if (s.x < -0.2) { s.x = 1.2; s.y = 0.12 + Math.random() * 0.76; }
    }
    rings.forEach((r) => { r.age += dt; });
    rings = rings.filter((r) => r.age < r.max);
    if (state === 'intro') return;

    // The clock runs while a round is going, but stops while a fish is being reeled in (and during
    // a pop-up), so a big fish never uses up the round.
    clock.classList.toggle('is-stopped', state === 'reel');
    fill.classList.toggle('is-stopped', state === 'reel');
    if (timeLeft > 0 && state !== 'reel') {
      timeLeft = Math.max(0, timeLeft - dt);
      fill.style.width = `${(timeLeft / (S.roundSeconds * 1000)) * 100}%`;
      clock.textContent = `${Math.ceil(timeLeft / 1000)}s`;
      if (timeLeft <= 0) {
        ending = true;
        if (state === 'ready') { finish(); return; }
      }
    }
    stateT += dt;

    if (state === 'casting' && stateT >= S.castMs) {
      const f = floatPos();
      rings.push({ x: f.x, y: f.y, age: 0, max: 800 });
      setState('waiting');
    } else if (state === 'waiting') {
      if (stateT >= waitMs) {
        setState('bite');
        ringClock = 0;
        say('Tap now!');
        castBtn.textContent = 'Catch!';
        const f = floatPos();
        rings.push({ x: f.x, y: f.y, age: 0, max: 700 });
      }
    } else if (state === 'bite') {
      ringClock += dt;
      if (ringClock > 260) {
        ringClock = 0;
        const f = floatPos();
        rings.push({ x: f.x, y: f.y, age: 0, max: 700 });
      }
      if (stateT >= S.biteMs) miss('It got away!');
    } else if (state === 'reel') {
      const end = stepReel(reel, dt, holding());
      ringClock += dt;
      if (ringClock > 420) {
        ringClock = 0;
        const f = floatPos();
        rings.push({ x: f.x, y: f.y, age: 0, max: 600 });
      }
      if (end === 'caught') hook();
      else if (end === 'lost') miss(pending.kind === 'supply' ? 'It slipped off the hook!' : 'It got away! Keep it inside the green bar.');
    } else if (state === 'result') {
      if (resultKind !== 'miss') {
        // Every catch is shown in a pop-up, which stops the clock until the child carries on.
        if (stateT >= S.jumpMs) {
          showCatchPopup(caught[caught.length - 1]);
          setState('popup');
        }
      } else if (stateT >= S.resultMs) {
        afterResult();
      }
    }
  }

  // ---- Drawing ----
  function render() {
    if (!lw) return;
    ctx.setTransform(FINE, 0, 0, FINE, 0, 0); // everything below is in scene pixels
    ctx.imageSmoothingEnabled = false;
    drawWater();
    drawSwimmers();
    drawBank();
    drawLineAndFloat();
    drawCatch();
    drawGoshawk();
    drawRod();
    drawReel();
  }

  // The reel bar on the right: a tall track, the green bar the child moves, the fish (or
  // school supply) on the line, and the catch meter beside it.
  function drawReel() {
    if (state !== 'reel' || !reel) return;
    const W = 24; // inside width, room for a fish
    const top = 5, barH = Math.max(40, waterH - 10), bottom = top + barH;
    const bx = lw - W - 10;
    const toY = (v) => Math.round(bottom - v * barH);
    // Frame and track.
    ctx.fillStyle = '#2f3142';
    ctx.fillRect(bx - 2, top - 2, W + 4, barH + 4);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(bx - 1, top - 1, W + 2, barH + 2);
    ctx.fillStyle = '#1d5a87';
    ctx.fillRect(bx, top, W, barH);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let y = top + 4; y < bottom; y += 9) ctx.fillRect(bx + 3 + ((y * 7) % 9), y, 6, 1);
    // The green bar (brighter while the fish is inside it).
    const zTop = toY(reel.zy + reel.L.zone), zBot = toY(reel.zy);
    ctx.fillStyle = reel.inside ? '#7fe08f' : '#5fbf72';
    ctx.fillRect(bx, zTop, W, zBot - zTop);
    ctx.fillStyle = reel.inside ? '#c6f7cf' : '#9be3a9';
    ctx.fillRect(bx, zTop, W, 1);
    ctx.fillStyle = '#3e8f52';
    ctx.fillRect(bx, zBot - 1, W, 1);
    // The catch: wriggles while it fights.
    const got = pending;
    if (got) {
      const sprite = got.kind === 'fish' ? fishSprite(got.fish.id) : supplySprite(got.supply.id);
      const wob = got.kind === 'fish' ? Math.round(Math.sin(gameClock / 90) * 1) : 0;
      const face = got.kind === 'fish' && reel.ty < reel.fy - 0.02 ? -1 : 1;
      const y = toY(reel.fy);
      ctx.save();
      ctx.translate(bx + W / 2 + wob, y);
      const size = got.kind === 'fish' ? REEL_SIZE : 1;
      const w = sprite.width * size, h = sprite.height * size;
      ctx.scale(face, 1);
      ctx.drawImage(sprite, -Math.round(w / 2), -Math.round(h / 2), w, h);
      ctx.restore();
    }
    // Catch meter.
    const mx = bx + W + 3;
    ctx.fillStyle = '#2f3142';
    ctx.fillRect(mx - 1, top - 2, 5, barH + 4);
    ctx.fillStyle = '#e9dcc2';
    ctx.fillRect(mx, top - 1, 3, barH + 2);
    const p = reel.progress;
    ctx.fillStyle = p < 0.34 ? '#e4572e' : p < 0.67 ? '#f2c14e' : '#6cc551';
    const fh = Math.round(p * (barH + 2));
    ctx.fillRect(mx, top + barH + 1 - fh, 3, fh);
  }

  function drawWater() {
    ctx.fillStyle = '#3f86b8';
    ctx.fillRect(0, 0, lw, waterH);
    // Soft light streaks that slide slowly.
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    for (let y = 5, i = 0; y < waterH - 4; y += 7, i++) {
      const off = Math.round(Math.sin(gameClock / 900 + i * 1.7) * 5);
      for (let x = (i * 23) % 30 - 10; x < lw; x += 30) ctx.fillRect(x + off, y, 9, 1);
    }
    ctx.fillStyle = 'rgba(20,70,110,0.18)';
    for (let y = 8, i = 0; y < waterH - 4; y += 11, i++) {
      const off = Math.round(Math.cos(gameClock / 1100 + i) * 4);
      for (let x = (i * 31) % 40 - 5; x < lw; x += 40) ctx.fillRect(x + off, y, 7, 1);
    }
    // Lily pads and a flower, like the atrium pond.
    for (const [nx, ny] of [[0.12, 0.18], [0.84, 0.3], [0.2, 0.82], [0.78, 0.88]]) {
      const x = Math.round(nx * lw), y = Math.round(ny * waterH);
      ctx.fillStyle = '#3f9d5a';
      ctx.fillRect(x - 3, y - 1, 7, 3);
      ctx.fillRect(x - 2, y - 2, 5, 5);
      ctx.fillStyle = '#3f86b8';
      ctx.fillRect(x + 1, y, 3, 1);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(0.84 * lw), Math.round(0.3 * waterH) - 3, 2, 2);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(Math.round(0.84 * lw), Math.round(0.3 * waterH) - 3, 1, 1);
    // Ripple rings.
    for (const r of rings) {
      const u = r.age / r.max;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - u) * 0.8})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(r.x + 0.5, r.y + 0.5, 2 + u * 9, 1 + u * 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawSwimmers() {
    ctx.globalAlpha = 0.4;
    for (const s of swimmers) drawFishAt(shadowOf(s.id), Math.round(s.x * lw), Math.round(8 + s.y * (waterH - 24)), s.dir, pondSize(s.id));
    ctx.globalAlpha = 1;
    // The fish that is coming to bite swims to the float.
    if (visitor && (state === 'casting' || state === 'waiting' || state === 'bite')) {
      const f = floatPos();
      const total = state === 'casting' ? 1 : waitMs;
      const elapsed = state === 'casting' ? 0 : Math.min(stateT, waitMs);
      const u = state === 'bite' ? 1 : Math.min(1, (state === 'casting' ? 0 : elapsed / total));
      const ease = 1 - (1 - u) * (1 - u);
      // Its nose stops at the float.
      const size = pondSize(visitor.id);
      const nose = Math.max(4, (shadowOf(visitor.id).width * size) / 2 - 5);
      const x = Math.round(visitor.x0 + (f.x - visitor.x0 - visitor.dir * nose) * ease);
      ctx.globalAlpha = 0.55;
      drawFishAt(shadowOf(visitor.id), x, Math.round(visitor.y), visitor.dir, size);
      ctx.globalAlpha = 1;
    }
  }

  // Fish sprites face right; dir -1 flips them. (x, y) is the centre.
  function drawFishAt(sprite, x, y, dir, scale = 1) {
    const w = sprite.width * scale, h = sprite.height * scale;
    ctx.save();
    ctx.translate(x, y);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(sprite, Math.round(-w / 2), Math.round(-h / 2), w, h);
    ctx.restore();
  }

  function drawBank() {
    // Rocks along the water's edge, then cream stone paving.
    ctx.fillStyle = '#e9dcc2';
    ctx.fillRect(0, waterH, lw, lh - waterH);
    ctx.fillStyle = '#d8c9a8';
    for (let y = waterH + 14; y < lh; y += 16) ctx.fillRect(0, y, lw, 1);
    for (let row = 0, y = waterH + 14; y < lh; y += 16, row++) for (let x = (row % 2) * 8; x < lw; x += 16) ctx.fillRect(x, y, 1, 16);
    for (let x = -3; x < lw + 6; x += 7) {
      const j = (x * 7) % 3;
      ctx.fillStyle = '#6e5339';
      ctx.fillRect(x, waterH - 2 + j % 2, 7, 6);
      ctx.fillStyle = '#9a7b57';
      ctx.fillRect(x + 1, waterH - 2 + j % 2, 5, 4);
      ctx.fillStyle = '#b89a73';
      ctx.fillRect(x + 1, waterH - 2 + j % 2, 3, 1);
    }
    // The bucket from the pack, beside the goshawk.
    ctx.drawImage(pack, PACK.bucket * PACK.cellW, 0, PACK.cellW, PACK.cellH, cx - 34, feetY - PACK.cellH + 8, PACK.cellW, PACK.cellH);
  }

  function drawGoshawk() {
    const row = WALKER.order.indexOf('up');
    const frameNo = Math.floor(gameClock / 220) % WALKER.frames;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(cx, feetY + 6, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(images.idle, (row * WALKER.frames + frameNo) * WALKER.w, 0, WALKER.w, WALKER.h, cx - WALKER.w / 2, feetY - 24, WALKER.w, WALKER.h);
  }

  function drawRod() {
    // A simple rod held out over the water. The handle is the child's theme colour (dark wood
    // for Original).
    const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const x0 = cx + 5, y0 = feetY - 8;
    const n = 26;
    const [main, light] = rod().rod;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      px(x0 + (tip.x - x0) * t, y0 + (tip.y - y0) * t, t < 0.3 ? handle : rod().id !== 'willow' && i % 5 === 0 ? light : main);
    }
    px(tip.x, tip.y - 1, '#c8c8d0');
  }

  // The line runs from the rod tip to the float, sagging a little.
  function drawLineAndFloat() {
    if (state === 'intro' || state === 'ready' || state === 'popup') return;
    let f = floatPos();
    let lift = 0;
    if (state === 'casting') {
      const u = Math.min(1, stateT / S.castMs);
      f = { x: tip.x + (f.x - tip.x) * u, y: tip.y + (f.y - tip.y) * u };
      lift = Math.sin(u * Math.PI) * 16;
      f.y -= lift;
    }
    if (state === 'result') {
      // Reeling in: the float comes back to the rod tip.
      const u = Math.min(1, stateT / (resultKind === 'miss' ? S.resultMs : S.jumpMs));
      f = { x: f.x + (tip.x - f.x) * u * 0.85, y: f.y + (tip.y - f.y) * u * 0.85 };
    }
    const sag = state === 'waiting' ? 3 : state === 'bite' || state === 'reel' ? 0 : 1; // tight while a fish pulls
    const midX = (tip.x + f.x) / 2, midY = (tip.y + f.y) / 2 + sag;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      ctx.fillRect(Math.round(a * tip.x + b * midX + c * f.x), Math.round(a * tip.y + b * midY + c * f.y), 1, 1);
    }
    // The float: coloured top (the theme colour, red for Original), white bottom. It bobs, then dips right under at a bite.
    let bob = state === 'waiting' ? Math.round(Math.sin(stateT / 260)) : 0;
    let dip = 0;
    if (state === 'bite' || state === 'reel') dip = Math.round(2 + Math.sin(stateT / 45));
    // While reeling, the float is dragged about as the fish swims up and down the bar.
    const pull = state === 'reel' && reel ? Math.round((reel.fy - 0.5) * 6) : 0;
    const fx = Math.round(f.x) + pull, fy = Math.round(f.y) + bob + dip;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx - 1, fy + 1, 3, 2);
    ctx.fillStyle = floatColour;
    ctx.fillRect(fx - 1, fy - 1, 3, 2);
    ctx.fillStyle = '#2f3142';
    ctx.fillRect(fx, fy - 3, 1, 2);
    if (state === 'bite' || state === 'reel') {
      // Water over the float: it has gone under.
      ctx.fillStyle = 'rgba(63,134,184,0.75)';
      ctx.fillRect(fx - 2, fy, 5, 4);
    }
  }

  // The catch leaps out of the water and falls back in.
  function drawCatch() {
    if (state !== 'result' && state !== 'popup') return;
    const got = caught[caught.length - 1];
    if (!got || resultKind === 'miss') return;
    const u = state === 'popup' ? 1 : Math.min(1, stateT / S.jumpMs);
    if (u >= 1) return;
    const f = floatPos();
    const sprite = got.kind === 'fish' ? fishSprite(got.fish.id) : supplySprite(got.supply.id);
    const hgt = Math.sin(u * Math.PI) * 34;
    const x = Math.round(f.x + u * 10), y = Math.round(f.y - hgt - 6);
    if (got.kind === 'fish') {
      const tilt = (u - 0.5) * 1.4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      const size = pondSize(got.fish.id);
      ctx.drawImage(sprite, (-sprite.width * size) / 2, (-sprite.height * size) / 2, sprite.width * size, sprite.height * size);
      ctx.restore();
    } else {
      ctx.drawImage(sprite, x - sprite.width, y - sprite.height, sprite.width * 2, sprite.height * 2);
    }
  }

  // ---- Controls ----
  // pointerdown for taps (a click can be missed), plus click with detail 0 for keyboards.
  // Holding a finger down anywhere on the pond lifts the reel bar; letting go drops it.
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.fishing-intro')) return;
    e.preventDefault();
    presses.add(e.pointerId);
    tap();
  });
  const release = (e) => { presses.delete(e.pointerId); };
  const letGo = () => { presses.clear(); keyHold = false; };
  const keyDown = (e) => {
    if (state !== 'reel' || (e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    keyHold = true;
  };
  const keyUp = (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (state === 'reel') e.preventDefault();
    keyHold = false;
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', letGo);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  function stopListening() {
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', letGo);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
  }
  castBtn.addEventListener('click', (e) => { if (e.detail === 0) tap(); });

  // Saves the round: the time (so the daily limit counts it) and any new supplies.
  // Safe to call twice. Kept on the device and sent later if the connection is down.
  function saveRound(finished, stars = 0) {
    if (roundSaved || !startedAt) return Promise.resolve(false);
    roundSaved = true;
    const endedAt = new Date();
    if (stars > 0) addStarsLocally(child.id, stars);
    return saveOrKeep({
      stars: { id: newId(), amount: stars },
      sessionId,
      childId: child.id,
      subject: 'plaza',
      activity: FISHING_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      // catches: every fish caught with its length, for the album and records.
      details: { casts, fish: caught.filter((c) => c.kind === 'fish').length, supplies: supplies.length, found: supplies,
        escaped: misses, catches: catches(), stars, rod: tackle.rod, bait: tackle.bait },
      fishingFinds: supplies.map((id) => ({ itemId: id, foundAt: foundAt[id] })),
    });
  }

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; onExit(); return; } // nothing started yet: just leave
    paused = true;
    const sure = await confirmBox({ title: 'Stop fishing?', text: 'Anything you have found is kept.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (!sure || over) { paused = false; return; }
    over = true;
    saveRound(false); // anything found is kept
    onExit();
  }

  const catches = () => caught.filter((c) => c.kind === 'fish').map((c) => ({ id: c.fish.id, cm: c.cm }));

  function finish() {
    if (over) return;
    over = true;
    const fishCount = catches().length;
    const top = biggest(catches());
    const isNew = !best || fishCount > best.fish;
    const topWeek = fishCount > 0 && (!weekBest || fishCount > weekBest.fish);
    // The arcade rule: up to 3 stars a day, and nothing for a go without a fish.
    const stars = fishCount > 0 ? arcadeStars({ isNew, topWeek, earnedToday: rounds ? starsToday(rounds, child.id) : null }) : 0;
    const saving = saveRound(true, stars);
    if (rounds) rounds.push({ childId: child.id, at: startedAt.toISOString(), stars, fish: fishCount, ...top });
    const lead = rounds && topWeek && family.length > 1;
    const title = lead ? 'Top of the board!' : fishCount >= 9 ? 'Brilliant fishing!' : fishCount >= 4 ? 'Nice catching!' : 'Good try!';
    const supplyLine = supplies.length
      ? el('p', { class: 'end-score' }, `New school supplies: ${supplies.map((id) => SUPPLIES.find((s) => s.id === id).name).join(', ')}`)
      : null;
    showGameEnd({
      child,
      title,
      lines: [
        el('p', { class: 'end-score' }, `You caught ${fishCount} fish${top.big ? `. The biggest was ${withArticle(fishName(top.big).toLowerCase())}, ${top.cm} cm` : ''}`),
        supplyLine,
        rounds && (fishCount > 0 || best) ? bestLine({ isNew, first: !best, text: best ? `Your most in one go: ${best.fish} fish` : null }) : null,
        lead ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Most fish in the family this week!') : null,
        fishCount > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's fishing stars. Fish again for fun, or to beat your score!") : null,
        el('div', { class: 'row fishing-end-row' }, rounds ? boardButton(() => showBoard()) : null, el('button', { class: 'btn btn-ghost', onclick: () => openAlbum() }, 'Album')),
      ],
      stars,
      saving,
      onAgain: () => playFishing(child, { onExit, found, records: recordsKnown ? records : null, rng, settings }),
      onExit,
    });
  }

  layout();
  say('');
  if (window.__fishingTest) window.__fishing = { get state() { return state; }, get caught() { return caught; }, get casts() { return casts; }, get misses() { return misses; }, get timeLeft() { return timeLeft; }, get reel() { return reel; }, get pending() { return pending; }, found, records };
  requestAnimationFrame((t) => { last = t; frame(t); });
}

// Checks the daily time limit and quiet hours first.
export const playFishing = guarded(playFishingNow);
