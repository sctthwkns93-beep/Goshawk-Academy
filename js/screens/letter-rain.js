// Letter Rain: an arcade spelling game (design in app/arcade-design.md, 21 Dec 2026).
// A word is read aloud and shown for 2 seconds, then hidden. Letters rain down and the child taps
// them in order to spell it. 60 seconds a go; a wrong letter costs 2 of them. The clock and the
// letters wait while a word is being shown, so every child gets the same playing time.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak, stopSpeaking } from '../engine/voice.js';
import { playTick, playWrong, playCorrect, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { familyOf, showLeaderboard } from './arcade-board.js';
import { readGoes, bestGo, LETTERS_ACTIVITY } from '../data/letter-rain.js';
import { LETTER_RAIN as S, shuffledWords, nextLetter, scoreFor } from '../content/letter-rain.js';

const COLOURS = ['#ff7a59', '#2ec4b6', '#5ab4e0', '#c38bff', '#ffc94d', '#7fd069'];

async function playLetterRainNow(child, { onExit, rng = Math.random }) {
  const loading = showLoading(onExit);
  const family = await familyOf(child);
  const goes = await readGoes(family.map((c) => c.id)).catch(() => null); // offline: no best score or leaderboard, the game still runs
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const best = goes ? bestGo(goes.filter((g) => g.childId === child.id)) : null;
  const weekBest = goes ? bestGo(thisWeek(goes)) : null;

  // ---- State ----
  let state = 'intro'; // intro, look (the word is showing), rain, done
  let words = shuffledWords(rng);
  let word = '';
  let at = 0; // the next letter needed
  let slipped = false; // a wrong letter in this word
  let lookLeft = 0;
  let timeLeft = S.seconds * 1000;
  let spawnIn = 0;
  let lastLane = -1;
  let waited = 0; // letters dropped while the needed one was not in reach
  let letters = 0;
  const spelled = [];
  const slips = []; // words with a wrong letter
  let wrong = 0;
  let looks = 0;
  let drops = []; // { ch, node, y (0 to 1), lane }
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  const sessionId = newId();
  const score = () => scoreFor(letters, spelled.length);

  // ---- Screen ----
  const scoreEl = el('span', { class: 'round-score' }, '0 points');
  const clock = el('span', { class: 'activity-count' }, `${S.seconds}s`);
  const fill = el('span', { class: 'time-fill' });
  const target = el('p', { class: 'rain-target' });
  const slots = el('div', { class: 'rain-slots', 'aria-live': 'polite' });
  const sky = el('div', { class: 'rain-sky' });
  const flash = el('div', { class: 'rain-flash', 'aria-hidden': 'true' });
  const hearBtn = canSpeak() ? el('button', { class: 'btn btn-small rain-help', disabled: true, onclick: () => speak(word) }, icon('speaker'), 'Hear it') : null;
  const lookBtn = el('button', { class: 'btn btn-small rain-help', disabled: true, onclick: lookAgain }, 'Look again (2 seconds)');

  const intro = el('div', { class: 'rain-intro card centre-text' },
    el('h2', {}, 'Letter Rain'),
    el('p', { 'data-audio-id': 'letters.intro.1' }, 'Look at the word and remember it. Then tap the falling letters in the right order to spell it.'),
    el('p', { 'data-audio-id': 'letters.intro.2' }, `You have ${S.seconds} seconds. A wrong letter costs you 2 seconds!`),
    best ? el('p', { class: 'racer-best' }, icon('star'), `Your best score: ${best.score}`) : null,
    el('div', { class: 'row' },
      goes ? el('button', { class: 'btn btn-ghost', onclick: () => showBoard() }, 'Leaderboard') : null,
      el('button', { class: 'btn rain-start', onclick: begin }, 'Start')));

  const stage = el('div', { class: 'rain-stage' }, sky, flash, intro);
  const node = backTo(el('div', { class: 'screen activity rain' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, scoreEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body rain-body' },
      el('div', { class: 'time-bar' }, fill),
      weekBest ? target : null,
      slots,
      stage,
      el('div', { class: 'rain-helps' }, hearBtn, lookBtn))), exit);
  show(node);

  // ---- Flow ----
  // The first word is spoken straight from this tap: iPads only allow speech to start that way.
  function begin() {
    wakeSound();
    intro.remove();
    startedAt = new Date();
    nextWord();
  }

  function nextWord() {
    if (!words.length) words = shuffledWords(rng);
    word = words.pop();
    at = 0;
    waited = 0;
    slipped = false;
    clearDrops();
    look();
  }

  function look() {
    state = 'look';
    lookLeft = S.showMs;
    lookBtn.disabled = true;
    if (hearBtn) hearBtn.disabled = false;
    drawSlots();
    speak(word);
  }

  function lookAgain() {
    if (state !== 'rain' || paused) return;
    looks += 1;
    lose();
    if (state !== 'done') look();
  }

  function drawSlots() {
    slots.classList.toggle('is-showing', state === 'look');
    slots.replaceChildren(...[...word].map((ch, i) => el('span', { class: `rain-slot${i < at ? ' is-done' : i === at && state === 'rain' ? ' is-next' : ''}` },
      i < at || state === 'look' ? ch : '\u00a0')));
    scoreEl.textContent = `${score()} ${score() === 1 ? 'point' : 'points'}`;
    drawTarget();
  }

  // The family's best score this week, until this go passes it.
  function drawTarget() {
    if (!weekBest) return;
    const holder = family.find((c) => c.id === weekBest.childId);
    const ahead = score() > weekBest.score;
    target.classList.toggle('is-ahead', ahead);
    target.textContent = ahead ? "You're in the lead this week!"
      : `Score to beat this week: ${weekBest.score} (${weekBest.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})`;
  }

  function lose() {
    timeLeft -= S.penaltyMs;
    flash.textContent = '-2 seconds';
    flash.classList.remove('on');
    void flash.offsetWidth; // restart the animation
    flash.classList.add('on');
    drawClock();
    if (timeLeft <= 0) finish();
  }

  function drawClock() {
    const left = Math.max(0, timeLeft);
    clock.textContent = `${Math.ceil(left / 1000)}s`;
    fill.style.width = `${(left / (S.seconds * 1000)) * 100}%`;
  }

  function clearDrops() {
    drops.forEach((d) => d.node.remove());
    drops = [];
  }

  // ---- Letters ----
  const lanesNow = () => Math.max(4, Math.min(9, Math.floor((sky.clientWidth || 360) / 84)));

  const inReach = () => drops.some((d) => d.ch === word[at] && d.y < 0.55);

  // y: how far down it starts (only the first few letters of a word start part way down).
  function spawn(y = 0) {
    const lanes = lanesNow();
    // Not the same lane twice running, and never on top of a letter that has only just appeared.
    const free = Array.from({ length: lanes }, (_, i) => i).filter((i) => i !== lastLane && !drops.some((d) => d.lane === i && Math.abs(d.y - y) < 0.25));
    if (!free.length) return;
    const lane = free[Math.floor(rng() * free.length)];
    lastLane = lane;
    const reach = inReach();
    const ch = nextLetter(word, at, reach, waited, rng);
    waited = reach || ch === word[at] ? 0 : waited + 1;
    const drop = { ch, y, lane, node: null };
    drop.node = el('button', { class: 'rain-drop', 'aria-label': `Letter ${ch}` }, ch);
    drop.node.style.background = COLOURS[Math.floor(rng() * COLOURS.length)];
    drop.node.style.left = `${((lane + 0.5) / lanes) * 100}%`;
    // On touch, not on release: a falling letter may have moved on by then.
    drop.node.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(drop); });
    drop.node.addEventListener('click', (e) => { if (e.detail === 0) tap(drop); }); // keyboard and switch control
    sky.append(drop.node);
    drops.push(drop);
    place(drop);
  }

  function place(d) {
    const h = sky.clientHeight || 400;
    const size = d.node.offsetHeight || 68;
    d.node.style.transform = `translate(-50%, ${Math.round(d.y * (h + size * 0.5) - size * 0.5)}px)`;
  }

  function remove(d, how) {
    drops = drops.filter((x) => x !== d);
    d.node.classList.add(how);
    d.node.disabled = true;
    setTimeout(() => d.node.remove(), 260);
  }

  function tap(d) {
    if (state !== 'rain' || paused || !drops.includes(d)) return;
    if (d.ch !== word[at]) {
      wrong += 1;
      if (!slipped) { slipped = true; slips.push(word); }
      playWrong();
      remove(d, 'is-wrong');
      lose();
      return;
    }
    letters += 1;
    at += 1;
    remove(d, 'is-right');
    if (at < word.length) {
      playTick();
      // If the next letter is not on its way, drop it soon.
      if (!inReach()) spawnIn = Math.min(spawnIn, 150);
      drawSlots();
      return;
    }
    playCorrect();
    spelled.push(word);
    drawSlots();
    slots.classList.add('is-complete');
    state = 'between';
    lookLeft = 450;
  }

  function finish() {
    if (over) return;
    over = true;
    state = 'done';
    stopAll();
    clearDrops();
    const total = score();
    const isNew = !best || total > best.score;
    const topWeek = total > 0 && (!weekBest || total > weekBest.score);
    // Nothing for a go with no points, so leaving it running never earns stars.
    const stars = total > 0 ? arcadeStars({ isNew, topWeek, earnedToday: goes ? starsToday(goes, child.id) : 0 }) : 0;
    const saving = save(true, stars);
    if (goes) goes.push({ childId: child.id, score: total, at: startedAt.toISOString(), stars });
    showGameEnd({
      child,
      title: goes && topWeek && family.length > 1 ? 'Top of the board!' : spelled.length >= 6 ? 'Super spelling!' : spelled.length >= 3 ? 'Great spelling!' : 'Good try!',
      lines: [
        el('p', { class: 'end-score' }, `You scored ${score()} ${score() === 1 ? 'point' : 'points'}`),
        goes && (score() > 0 || best) ? bestLine({ isNew, first: !best, text: best ? `Your best score: ${best.score}` : null }) : null,
        goes && topWeek && family.length > 1 ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Top score in the family this week!') : null,
        spelled.length ? el('p', { class: 'rain-words' }, el('strong', {}, `Words spelled (${spelled.length}): `), spelled.join(', ')) : null,
        slips.length ? el('p', { class: 'rain-words' }, el('strong', {}, 'Look at these again: '), slips.join(', ')) : null,
        total > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Letter Rain stars. Play again for fun, or to beat your score!") : null,
        goes ? el('button', { class: 'btn btn-ghost', onclick: () => showBoard() }, 'Leaderboard') : null,
      ],
      stars,
      saving,
      onAgain: () => playLetterRain(child, { onExit, rng }),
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
      activity: LETTERS_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: { score: score(), letters, words: spelled, slips, wrong, looks, stars },
    });
  }

  const showBoard = () => showLeaderboard({ child, family, goes, pickBest: bestGo, text: (g) => `${g.score} ${g.score === 1 ? 'point' : 'points'}` });

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true;
    stopSpeaking();
    const sure = await confirmBox({ title: 'Stop now?', text: 'This go will not get a score.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    if (!sure) { paused = false; return; }
    over = true;
    stopAll();
    save(false);
    onExit();
  }

  // On a laptop, typing a letter taps the lowest falling one.
  const onKey = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (state !== 'rain' || paused || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return;
    const d = drops.filter((x) => x.ch === e.key.toLowerCase()).sort((a, b) => b.y - a.y)[0];
    if (d) tap(d);
  };
  window.addEventListener('keydown', onKey);
  function stopAll() { window.removeEventListener('keydown', onKey); stopSpeaking(); }

  // ---- Game loop ----
  let last = 0;
  function frame(t) {
    if (over) return;
    if (!document.body.contains(node)) { stopAll(); return; }
    // Long gaps (the app hidden, a slow device) count as a short step.
    const dt = Math.min(100, last ? t - last : 16);
    last = t;
    if (!paused) step(dt);
    if (!over) requestAnimationFrame(frame);
  }

  function step(dt) {
    if (state === 'look' || state === 'between') {
      lookLeft -= dt;
      if (lookLeft > 0) return;
      if (state === 'between') { slots.classList.remove('is-complete'); nextWord(); return; }
      state = 'rain';
      if (!drops.length) for (let i = S.startWith; i > 0; i--) spawn(i * 0.09);
      spawnIn = 0;
      lookBtn.disabled = false;
      drawSlots();
      return;
    }
    if (state !== 'rain') return;
    timeLeft -= dt;
    drawClock();
    if (timeLeft <= 0) { finish(); return; }
    spawnIn -= dt;
    if (spawnIn <= 0) { spawn(); spawnIn = S.spawnMs; }
    for (const d of drops.slice()) {
      d.y += dt / S.fallMs;
      if (d.y >= 1) { drops = drops.filter((x) => x !== d); d.node.remove(); } else place(d);
    }
  }

  if (window.__racerTest) {
    window.__rain = {
      get state() { return state; }, get word() { return word; }, get at() { return at; }, get score() { return score(); },
      get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, get drops() { return drops; }, spelled, slips,
    };
  }
  drawClock();
  drawTarget();
  requestAnimationFrame(frame);
}

// Checks the daily time limit and quiet hours first.
export const playLetterRain = guarded(playLetterRainNow);
