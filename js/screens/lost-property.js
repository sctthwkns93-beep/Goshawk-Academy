// Lost Property: a just for fun hall arcade game (design in app/arcade-design.md, 25 Dec 2026).
// A side scrolling platformer: the child's own character finds every lost item in the level and
// takes them to the office. A slip goes back to the last checkpoint; the quickest time wins.
// Left, right and jump buttons on a tablet or phone; arrow keys and Space on a laptop.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playWhoosh, playPlop, playTwinkle, playCoins, playBell, playBlips, playDoors, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { accentOf, accentShades } from '../data/accent.js';
import { readLost, bestLost, onLevel, LOST_ACTIVITY } from '../data/lost-property.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { LOST as S, LEVELS, EDITION, levelOf, newLost, moverAt, topX, topY } from '../content/lost-property.js';
import { makeArt } from './lost-property-art.js';
import { characterOf, characterSheets } from '../world/character.js';
import { loadImages } from '../world/sprites.js';
import { timeText } from '../content/racer.js';

const STEP = 1 / 120; // small equal steps, so fast and slow devices play the same
const HEIGHT = 160; // units that always fit up and down...
const FLOOR = 124; // ...with the floor this far down: the buttons sit over the ground below it
const MIN_WIDE = 190; // always show at least this many units across
const LEFT_KEYS = ['ArrowLeft', 'a', 'A'], RIGHT_KEYS = ['ArrowRight', 'd', 'D'], JUMP_KEYS = [' ', 'ArrowUp', 'w', 'W'];

// The level each child last chose, until the app is closed.
const lastLevel = new Map();
export const chosenLevel = (child) => levelOf(lastLevel.get(child.id));

async function playLostNow(child, { onExit }) {
  const loading = showLoading(onExit);
  let level = chosenLevel(child); // every level is open from the start (Scott, 25 Dec 2026)
  const family = await familyOf(child);
  const [all, sheets, images] = await Promise.all([
    readLost(family.map((c) => c.id)).catch(() => null), // offline: no leaderboard, the game still runs
    characterSheets(characterOf(child)),
    loadImages(),
  ]);
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const bestOn = (l) => (all ? bestLost(onLevel(all, l.key).filter((x) => x.childId === child.id)) : null);
  const weekBestOn = (l) => (all ? bestLost(thisWeek(onLevel(all, l.key))) : null);
  const showBoard = () => showLeaderboard({ child, family, goes: all, pickBest: bestLost, text: (x) => timeText(x.ms), levels: LEVELS, level: level.key });
  const shades = accentShades(accentOf(child));

  // ---- State ----
  let d = newLost(level);
  let state = 'intro'; // intro, play, home (walking into the office)
  let clock = 0;
  let stepT = 0; // moves the legs
  let homeT = 0;
  let spare = 0; // time not yet used by a step
  let camX = null;
  let camY = 0;
  let standing = 0; // the height last stood at, so the view does not bob with every jump
  let puffs = [];
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  let pointing = false; // show the way: from the first visit to the shut office, and once all are found
  const sessionId = newId();
  const held = new Set(); // keys held down

  // ---- Screen ----
  const canvas = el('canvas', { class: 'bear-canvas', 'aria-label': 'The game. Use the arrow keys to run and Space to jump' });
  const found = el('span', {});
  const time = el('span', { class: 'lost-time' });
  const info = el('div', { class: 'lost-info', hidden: true }, found, time);
  const note = el('p', { class: 'lost-note', role: 'status', hidden: true });
  const arrow = (way) => el('span', { class: `lost-arrow lost-${way}`, 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M15.5 4.5 7 12l8.5 7.5z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>' });
  const pad = el('div', { class: 'lost-pad', role: 'img', 'aria-label': 'Left and right buttons' }, arrow('left'), arrow('right'));
  const jumpBtn = el('div', { class: 'lost-jump', role: 'img', 'aria-label': 'Jump button' }, 'Jump');
  const controls = el('div', { class: 'lost-controls', hidden: true }, pad, jumpBtn);
  let intro = makeIntro();
  const stage = el('div', { class: 'bear-stage' }, canvas, info, note, controls, intro);
  const node = backTo(el('div', { class: 'screen activity bear lost' }, stage,
    el('button', { class: 'icon-btn bear-stop', 'aria-label': 'Stop', onclick: exit }, icon('close'))), exit);
  show(node);

  // The start screen: pick a level, see its best time, then Start. The level shows behind it.
  function makeIntro() {
    const node = gameIntro({
      className: 'bear-intro', title: 'Lost Property', family, goes: all && onLevel(all, level.key), pickBest: bestLost, text: (go) => timeText(go.ms),
      lines: [
        ['lost.intro.1', `Find all ${d.items.length} lost things, then take them to the office. The quickest time wins!`],
        [`lost.intro.${level.key}`, level.hazards],
      ],
      best: null,
      start: 'Start', onStart: begin, openBoard: showBoard,
    });
    const levels = el('div', { class: 'lost-levels', role: 'group', 'aria-label': 'Levels' }, ...LEVELS.map((l) => {
      const time = bestOn(l);
      return el('button', { class: 'lost-level', 'aria-pressed': String(l === level), onclick: () => pickLevel(l) },
        el('span', {}, l.name), el('small', {}, time ? `Best: ${timeText(time.ms)}` : 'No time yet'));
    }));
    node.querySelector('.arcade-start').before(levels);
    return node;
  }
  function pickLevel(l) {
    if (l === level) return;
    wakeSound();
    playTick();
    level = l;
    lastLevel.set(child.id, l.key);
    d = newLost(l);
    camX = null;
    camY = 0;
    standing = 0;
    art = artFor();
    const next = makeIntro();
    intro.replaceWith(next);
    intro = next;
    next.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }

  function begin() {
    wakeSound();
    intro.remove();
    startedAt = new Date();
    state = 'play';
    info.hidden = false;
    controls.hidden = false;
    drawInfo();
    const top = weekBestOn(level);
    const holder = top && family.find((c) => c.id === top.childId);
    tell(top ? `Time to beat this week: ${timeText(top.ms)} (${top.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})` : 'Find everything, then get to the office!', 3.5);
  }

  function drawInfo() {
    found.textContent = `Found ${d.items.length - d.left()} of ${d.items.length}`;
    time.textContent = timeText(d.time * 1000);
  }
  let noteT = 0;
  function tell(words, seconds) { note.textContent = words; note.hidden = false; noteT = seconds; }

  // ---- Buttons. Each finger is followed, so sliding from left to right works ----
  const padFingers = new Map();
  const jumpFingers = new Set();
  const sideOf = (e) => { const r = pad.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
  const lightPad = () => { const w = way(); pad.classList.toggle('go-left', w < 0); pad.classList.toggle('go-right', w > 0); };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(pad, e); padFingers.set(e.pointerId, sideOf(e)); lightPad(); });
  pad.addEventListener('pointermove', (e) => { if (padFingers.has(e.pointerId)) { padFingers.set(e.pointerId, sideOf(e)); lightPad(); } });
  jumpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(jumpBtn, e); jumpFingers.add(e.pointerId); jumpBtn.classList.add('is-down'); pressJump(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    pad.addEventListener(type, (e) => { padFingers.delete(e.pointerId); lightPad(); });
    jumpBtn.addEventListener(type, (e) => { if (jumpFingers.delete(e.pointerId) && !jumpFingers.size) { jumpBtn.classList.remove('is-down'); d.release(); } });
  }
  stage.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press must not open a menu
  function hold(target, e) { try { target.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ } }

  // Which way to run: the newest finger on the pad, or the keys.
  function way() {
    const fingers = [...padFingers.values()];
    if (fingers.length) return fingers[fingers.length - 1];
    return (RIGHT_KEYS.some((k) => held.has(k)) ? 1 : 0) - (LEFT_KEYS.some((k) => held.has(k)) ? 1 : 0);
  }
  function pressJump() { if (state === 'play' && !paused) d.jump(); }
  function letGo() { held.clear(); padFingers.clear(); jumpFingers.clear(); jumpBtn.classList.remove('is-down'); d.release(); lightPad(); }

  const onKeyDown = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (state !== 'play' || paused || ![...LEFT_KEYS, ...RIGHT_KEYS, ...JUMP_KEYS].includes(e.key)) return;
    e.preventDefault();
    if (e.repeat) return;
    held.add(e.key);
    if (JUMP_KEYS.includes(e.key)) pressJump();
  };
  const onKeyUp = (e) => { held.delete(e.key); if (JUMP_KEYS.includes(e.key)) d.release(); };
  // The device locked or another app opened: let go of everything. Nothing moves while it is hidden.
  const onHide = () => { if (!document.body.contains(node)) stopAll(); else letGo(); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onHide);
  document.addEventListener('visibilitychange', onHide);
  function stopAll() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onHide);
    document.removeEventListener('visibilitychange', onHide);
  }

  // ---- Finishing, saving and leaving ----
  const finalMs = () => Math.round(d.time * 100) * 10;

  function finish() {
    over = true;
    stopAll();
    const ms = finalMs();
    const best = bestOn(level);
    const isNew = !best || ms < best.ms;
    const weekBest = weekBestOn(level);
    const topWeek = !weekBest || ms < weekBest.ms;
    // At most 3 stars a day from the whole game, not from each level (Scott, 25 Dec 2026).
    const stars = arcadeStars({ isNew, topWeek, earnedToday: all ? starsToday(all, child.id) : null });
    const saving = save(true, stars);
    if (all) all.push({ childId: child.id, level: level.key, ms, at: startedAt.toISOString(), stars });
    const top = all && topWeek && family.length > 1;
    showGameEnd({
      child,
      title: top ? 'Top of the board!' : isNew && best ? 'New best time!' : 'Everything is back!',
      lines: [
        el('p', { class: 'end-score' }, `${level.name}: ${timeText(ms)}`),
        el('p', { class: 'rain-words' }, d.slips ? `Slips: ${d.slips}. Fewer slips means a faster time!` : 'No slips at all. Perfect!'),
        !all ? null : best ? bestLine({ isNew, first: false, text: `Your best time: ${timeText(best.ms)}` }) : el('p', { class: 'end-best end-best-new' }, icon('star'), 'Your first time!'),
        top ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Fastest in the family this week!') : null,
        !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Lost Property stars. Play again for fun, or to beat your time!") : null,
        all ? boardButton(showBoard) : null,
      ],
      stars,
      saving,
      onAgain: () => playLostProperty(child, { onExit }),
      onExit,
    });
  }

  // Saves the go (its time counts towards the daily limit). Safe to call twice.
  // Kept on the device and sent later if the connection is down.
  function save(finished, stars = 0) {
    if (saved || !startedAt) return Promise.resolve(false);
    saved = true;
    const endedAt = new Date();
    if (stars > 0) addStarsLocally(child.id, stars);
    return saveOrKeep({
      stars: { id: newId(), amount: stars },
      sessionId,
      childId: child.id,
      subject: 'plaza',
      activity: LOST_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: { level: level.key, edition: EDITION, found: d.items.length - d.left(), slips: d.slips, stars, ...(finished ? { time_ms: finalMs(), seconds: finalMs() / 1000 } : {}) },
    });
  }

  async function exit() {
    if (over || paused) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true; // the clock stops too
    letGo();
    const sure = await confirmBox({ title: 'Stop now?', text: 'This go will not get a time.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    paused = false;
    if (!sure) return;
    over = true;
    stopAll();
    save(false);
    onExit();
  }

  // ---- Drawing (in units, scaled up with sharp pixels) ----
  const g = canvas.getContext('2d');
  const artFor = () => makeArt(g, images, shades ? shades.base : '#e5484d', level.look);
  let art = artFor();
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };

  function draw(dt) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((stage.clientWidth || 360) * dpr)), h = Math.max(1, Math.round((stage.clientHeight || 600) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(h / HEIGHT, w / MIN_WIDE);
    const wide = w / scale, tall = h / scale;
    const floorY = FLOOR + (tall - HEIGHT) * 0.5;

    // The view follows the character, looking a little ahead, and up when they climb.
    const wantX = Math.max(0, Math.min(level.end - wide, d.x - wide * 0.5 + d.way * 16));
    if (d.on) standing = d.y;
    const wantY = Math.max(0, standing + 52 - floorY);
    if (camX === null) camX = wantX;
    camX += (wantX - camX) * Math.min(1, dt * 5);
    camY += (wantY - camY) * Math.min(1, dt * 5);
    const left = Math.round(camX * scale) / scale, up = Math.round(camY * scale) / scale;
    g.setTransform(scale, 0, 0, scale, Math.round(-left * scale), Math.round((floorY + up) * scale));
    g.imageSmoothingEnabled = false;
    const from = left - 1, to = left + wide + 1;
    const seen = (x, size) => x + size > from - 12 && x - size < to + 12;

    art.wall(from, to, floorY + up + 1, tall - floorY + 1, clock);
    if (seen(level.office, 40)) art.office(level.office, d.left() === 0, clock);
    art.ground(level.floor, from, to, tall - floorY + 1);
    for (const p of level.tops) { const x = topX(p, d.world); if (seen(x, p.w)) art.top(p.kind, x, -Math.round(topY(p, d.world) * scale) / scale, p.w); }
    level.flags.forEach((x, n) => { if (seen(x, 20)) art.flag(x, n <= d.flag); });
    for (const i of d.items) {
      if (i.got || !seen(i.x, 14)) continue;
      const y = -i.y + Math.sin(clock * 3 + i.x) * 1.2;
      art.glow(i.x, y, clock + i.x);
      art.item(i.kind, i.x, y);
    }
    for (const m of level.movers) {
      const at = moverAt(m, d.world);
      if (!seen(at.x, 14)) continue;
      if (m.kind === 'robot') art.robot(at.x, clock, at.way);
      else if (m.kind === 'plane') art.plane(at.x, at.y, at.way);
      else if (m.kind === 'bird') art.pigeon(at.x, at.y, clock, at.way);
      else art.bouncer(at.x, at.y);
    }
    drawRunner();
    art.paint(level.floor, clock, from, to); // in front, so a slip goes under it
    for (const p of puffs) { g.globalAlpha = Math.max(0, 1 - p.t / 0.6); box(p.colour, p.x, -p.y, 2, 2); }
    g.globalAlpha = 1;
    if (pointing && state === 'play' && !d.slipT) drawPointer();
  }

  function drawRunner() {
    if (d.safe > 0 && Math.floor(clock * 12) % 2) return; // blinks while nothing can bump them
    const moving = state === 'play' && Math.abs(d.vx) > 12;
    const facing = state === 'home' ? 1 : d.way > 0 ? 0 : 2; // on the sheets: right, up, left, down
    const air = !d.on && state === 'play';
    const frame = air ? 2 : state === 'home' || !moving ? Math.floor(clock / 0.2) % 6 : Math.floor(stepT) % 6;
    g.save();
    if (state === 'home') g.globalAlpha = Math.max(0, 1 - homeT / 0.8);
    if (d.on === 'floor') box('rgba(0,0,0,0.18)', d.x - 6, 0, 12, 1);
    g.translate(d.x, -d.y + 1);
    if (d.slipT > 0) { g.globalAlpha = Math.max(0, d.slipT / S.slip); g.translate(0, -12); g.rotate((S.slip - d.slipT) * 9 * d.way); g.translate(0, 12); }
    g.drawImage(moving || air || state === 'home' ? sheets.run : sheets.idle, (facing * 6 + frame) * 16, 0, 16, 32, -8, -32, 16, 32);
    g.restore();
  }

  // An arrow over the character's head, to the nearest missing item or the open office.
  function drawPointer() {
    const missing = d.items.filter((i) => !i.got).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
    const gap = (missing ? missing.x : level.office) - d.x;
    if (Math.abs(gap) < 40) return;
    const side = Math.sign(gap), x = Math.round(d.x + side * (3 + Math.sin(clock * 6) * 1.5)), y = Math.round(-d.y - 42);
    for (let k = 0; k < 6; k++) box('#1d1b2a', x + side * k * 2 - 2, y - 7 + k, 4, 14 - k * 2);
    for (let k = 0; k < 5; k++) box('#ffd34d', x + side * k * 2 - 1, y - 5 + k, 2, 10 - k * 2);
  }

  function sparkle(x, y, n, colour) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; puffs.push({ x, y, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42 + 24, t: 0, colour }); }
  }

  // ---- Game loop ----
  let last = 0;
  function frame(t) {
    if (over) return;
    if (!document.body.contains(node)) { stopAll(); return; }
    // Long gaps (the app hidden, a slow device) count as a short step.
    const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
    last = t;
    if (!paused) update(dt);
    if (over) return;
    draw(paused ? 0 : dt);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    clock += dt;
    if (noteT > 0) { noteT -= dt; if (noteT <= 0) note.hidden = true; }
    puffs = puffs.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 120 * dt; return p.t < 0.6; });
    if (state === 'play') {
      stepT += dt * Math.abs(d.vx) * 0.13;
      spare += dt;
      while (spare >= STEP && state === 'play') {
        spare -= STEP;
        for (const event of d.step(STEP, way())) happened(event);
      }
      drawInfo();
    } else if (state === 'home') {
      homeT += dt;
      if (homeT > 1.1) finish();
    }
  }

  function happened(event) {
    if (event === 'jump') playWhoosh({ length: 0.16, volume: 0.04 });
    if (event === 'item') {
      playCoins(2);
      sparkle(d.x, d.y + 20, 10, '#ffd34d');
      if (!d.left()) { pointing = true; playTwinkle(); tell('That is everything! Get to the office!', 3); }
    }
    if (event === 'flag') { playBell(); sparkle(d.x, 34, 8, shades ? shades.base : '#e5484d'); tell('Checkpoint!', 1.4); }
    if (event === 'slip') { playPlop(); sparkle(d.x, Math.max(0, d.y + 8), 8, d.y < 0 ? { corridor: '#7fdcf2', library: '#9c86f0' }[level.look] || '#ffffff' : '#ffffff'); }
    if (event === 'shut') {
      playBlips(2);
      pointing = true;
      tell(`The office needs everything. ${d.left()} still to find!`, 4);
    }
    if (event === 'done') { state = 'home'; note.hidden = true; controls.hidden = true; playDoors(); }
  }

  if (window.__racerTest) window.__lost = { get state() { return state; }, get d() { return d; }, get level() { return level; } };
  requestAnimationFrame(frame);
}

// Checks the daily time limit and quiet hours first.
export const playLostProperty = guarded(playLostNow);
