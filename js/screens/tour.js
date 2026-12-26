// The first-time intro tour (Part G, app/intro-tour-design.md). An envelope addressed to the child
// turns over to show the crest seal; tapping the seal opens the acceptance letter. "Start school
// year" carries on into the fly-through (the same crest and clouds as the launch animation), then
// the rooms inside (js/screens/tour-rooms.js), and hands over to the character maker at the end.
//
// Plays on a child's first Play and cannot be skipped then. replay: true (the Menu's "Watch the
// tour", a later part) adds a Skip button and lets a tap skip the fly-through.
// If anything fails to load, it goes straight on (onDone), so a child never gets stuck.
import { el, openPopup } from '../ui.js';
import { playPage, playPop, wakeSound } from '../engine/sounds.js';
import { askSkip } from './skip-ask.js';
import { loadIntro, flyThrough } from './intro.js';
import { prepareRooms, createTourAudio } from './tour-rooms.js';
import { LETTER, LINES, OUTSIDE, fill } from '../data/tour.js';

const CREST = 'img/brand/crest.png';
const FLIP_AFTER = 1400;    // ms the envelope front shows before it turns over
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((go) => { setTimeout(go, reduced() ? 0 : ms); });

// onDone() opens the school (which shows the character maker for a new child) and resolves once it is ready.
export async function showTour(child, { onDone, replay = false } = {}) {
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    try { onDone(); } catch { /* the school opens itself on the next Play */ }
  };
  try {
    await runTour(child, { replay, done });
  } catch {
    done();
  }
}

async function runTour(child, { replay, done }) {
  const name = (child && child.nickname) || '';
  const audio = createTourAudio();
  // The fly-through pictures are usually fetched already by the launch screen.
  loadIntro().catch(() => {});

  const crestImg = () => el('img', { src: CREST, alt: '', draggable: 'false' });

  // The envelope: a card with a front (the child's name) and a back (flap and seal).
  const seal = el('span', { class: 'tour-seal' }, crestImg());
  const front = el('div', { class: 'tour-env-face tour-env-front' },
    el('span', { class: 'tour-stamp' }, crestImg()),
    el('span', { class: 'tour-env-name', 'data-line': LETTER.front.id }, fill(LETTER.front.text, name)),
    el('span', { class: 'tour-env-note', 'data-line': LETTER.frontNote.id }, LETTER.frontNote.text));
  const back = el('div', { class: 'tour-env-face tour-env-back' },
    el('span', { class: 'tour-env-flap' }), seal);
  const card = el('div', { class: 'tour-env-card' }, front, back);
  const envelope = el('button', { class: 'tour-env', type: 'button', 'aria-label': `A letter for ${name || 'you'}. Tap to open it.` }, card);
  const hint = el('p', { class: 'tour-hint', 'data-line': LETTER.hint.id }, LETTER.hint.text);

  // The letter itself.
  const letterCrest = el('img', { class: 'tour-letter-crest', src: CREST, alt: 'Goshawk Academy crest', draggable: 'false' });
  const start = el('button', { class: 'btn tour-start', type: 'button', 'data-line': LETTER.button.id }, LETTER.button.text);
  const letter = el('article', { class: 'tour-letter', 'aria-label': 'Your letter from Goshawk Academy' },
    letterCrest,
    el('div', { class: 'tour-letter-text' },
      ...LETTER.body.map((line) => el('p', { 'data-line': line.id }, fill(line.text, name))),
      el('p', { class: 'tour-sign', 'data-line': LETTER.signature.id }, LETTER.signature.text),
      el('p', { class: 'tour-role', 'data-line': LETTER.role.id }, LETTER.role.text)),
    start);

  const skip = replay ? el('button', { class: 'world-btn tour-skip', type: 'button' }, 'Skip') : null;
  const box = el('div', { class: 'tour', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Welcome to Goshawk Academy' },
    el('div', { class: 'tour-stage' }, envelope, hint), letter, ...(skip ? [skip] : []));
  document.body.append(box);

  // Back: skips on a replay, does nothing on the first viewing.
  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    forget();
    box.remove();
    done();
  };
  let closeAsk = null;
  const wantLeave = () => {
    if (leaving || closeAsk) return;
    closeAsk = askSkip(box, 'Skip the video?', {
      onSkip: () => { closeAsk = null; leave(); },
      onKeep: () => { closeAsk = null; },
    });
  };
  let forget = () => {};
  const onBack = () => {
    if (closeAsk) closeAsk(); else if (replay) wantLeave();
    if (!leaving) forget = openPopup(onBack);
  };
  forget = openPopup(onBack);
  if (skip) skip.addEventListener('click', wantLeave);

  // 1. The envelope arrives, then turns over to show the seal.
  await wait(30);
  box.classList.add('arrive');
  playPage();
  let flipped = false;
  const flip = () => {
    if (flipped) return;
    flipped = true;
    box.classList.add('flip');
    setTimeout(() => box.classList.add('ready'), reduced() ? 0 : 800);
  };
  const flipTimer = setTimeout(flip, reduced() ? 300 : FLIP_AFTER);

  // 2. Tapping the envelope (once turned over) breaks the seal and the letter slides out.
  await new Promise((go) => {
    envelope.addEventListener('click', () => {
      if (leaving) return;
      if (!flipped) { clearTimeout(flipTimer); flip(); return; }
      go();
    });
  });
  if (leaving) return;
  envelope.disabled = true;
  box.classList.add('open');
  playPop();
  await wait(550);
  box.classList.add('out');
  playPage();
  await wait(700);
  box.classList.add('reading');
  start.focus({ preventScroll: true });

  // 3. "Start school year": the letter fades leaving its crest, which the fly-through picks up from.
  // The tap also unlocks the optional narration and music (iPads need a tap first).
  await new Promise((go) => { start.addEventListener('click', () => { audio.unlock(); wakeSound(); go(); }, { once: true }); });
  if (leaving) return;
  start.disabled = true;
  box.classList.add('go');
  await wait(450);
  if (leaving) return;
  const crestBox = letterCrest.getBoundingClientRect();

  // The caption shown over the outside of the school.
  const caption = el('p', { class: 'tour-caption', 'aria-live': 'polite', 'data-line': OUTSIDE.caption });
  const [from, to] = OUTSIDE.captionAt;
  let shown = false;
  const onTime = (t) => {
    const on = t >= from && t < to;
    if (on === shown) return;
    shown = on;
    caption.textContent = on ? LINES[OUTSIDE.caption] : '';
    caption.classList.toggle('on', on);
  };

  forget();
  leaving = true;
  // Wait (briefly) for the pictures, so the fly-through covers the screen the moment it starts.
  await Promise.race([loadIntro(), wait(2500)]).catch(() => {});
  // The first room is set up behind the fly-through as it reaches the doors. If the rooms cannot
  // load, the tour ends there and goes on to the character maker.
  let roomsReady = null;
  const prepare = () => {
    roomsReady = roomsReady || prepareRooms({ audio, skippable: replay, cave: child.cave_on !== false }).catch(() => { done(); return null; });
    return roomsReady;
  };
  const flight = flyThrough({
    openSchool: prepare,
    crestBox: crestBox.width ? crestBox : null,
    time: OUTSIDE.time,
    path: OUTSIDE.path,
    sounds: OUTSIDE.sounds,
    skippable: replay,
    confirmSkip: replay,
    extras: [caption],
    onTime,
  });
  // The fly-through now covers the screen, so the letter underneath can go.
  requestAnimationFrame(() => requestAnimationFrame(() => box.remove()));
  await flight;

  const rooms = await Promise.race([prepare(), wait(8000).then(() => null)]);
  if (!rooms) { audio.stop(); done(); return; }
  // Back skips the rooms on a replay, and does nothing on the first viewing.
  let playing = true;
  let forgetRooms = () => {};
  const backInRooms = () => {
    if (replay) rooms.back();
    if (playing) forgetRooms = openPopup(backInRooms);
  };
  forgetRooms = openPopup(backInRooms);
  await rooms.play();
  playing = false;
  forgetRooms();
  // The character maker opens underneath, then the tour fades away.
  done();
  rooms.close();
}
