// Goshawk Swoop: a sum at the top, answers float across the sky, tap the right one.
// 60 seconds, personal best. Uses quick-fire mixed questions at the child's level (adaptive).
// A wrong tap wobbles and pops that answer; the sum stays so the child can find the right one.
// It still scores, but counts as wrong for the difficulty level. Each wrong tap costs 2 seconds, so
// tapping everything does not pay (Scott, 23 Dec 2026).
import { el, show, screen, backTo } from '../../../ui.js';
import { icon } from '../../../icons.js';
import { applyTheme, themeKey } from '../../../themes.js';
import { playCorrect, playWrong } from '../../../engine/sounds.js';
import { createLevelTracker } from '../../../engine/adaptive.js';
import { canSpeak, speak, stopSpeaking, spokenForm } from '../../../engine/voice.js';
import { quickfireQuestion } from '../../../content/maths/quickfire.js';
import { swoopDistractors, shuffle } from '../../../content/maths/games.js';
import { getBestScore } from '../../../data/progress.js';
import { SWOOP_BOARD } from '../../../data/practice-boards.js';
import { starsFor } from '../../../data/rewards.js';
import { END_MESSAGES } from '../../../data/feedback-messages.js';
import { showLoading, savedLevel, gameSession, confirmStop, showGameEnd, bestLine, familyLines, guarded } from './kit.js';

export const SWOOP_SECONDS = 60;
const PENALTY_MS = 2000; // a wrong tap

// The Maths version. English passes its own settings (js/screens/english/games.js).
// question(level, child) returns a question with options: the right answer plus 3 wrong ones.
export const MATHS_SWOOP = {
  title: 'Goshawk Swoop',
  lead: 'Answers float across the sky. Tap the right one before it floats away!',
  activity: 'game_swoop',
  board: SWOOP_BOARD,
  subject: 'maths',
  topic: 'maths.games.swoop',
  levelTopics: ['maths.games.swoop', 'maths.quickfire.mixed'],
  question: (level, child) => {
    const q = quickfireQuestion('mixed', level, child.year_group);
    return { ...q, options: [q.answer, ...swoopDistractors(q.answer)] };
  },
  same: (a, b) => Math.abs(Number(a) - Number(b)) < 1e-9,
  skyClass: '',
};
const CROSS_SECONDS = 7.5; // how long an answer takes to float across the sky
const LANES = 4;
const REPEAT_TRIES = 20;

// One shape per world, drawn in a 120 x 96 box. Colours are in css/themes.css (--swoop-...).
// shift: moves the number sideways (pixels) so it sits on the body of the fish.
function starPoints(cx, cy, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}
const SHAPES = {
  ocean_reef: { name: 'fish', shift: -6, svg: '<path class="swoop-shape" d="M94 48 L118 20 L118 76 Z"/><ellipse class="swoop-shape" cx="54" cy="48" rx="46" ry="36"/><circle class="swoop-detail" cx="20" cy="38" r="4"/>' },
  ancient_forest: { name: 'leaf', shift: 0, svg: '<path class="swoop-shape" d="M4 48 C 28 2, 92 2, 116 48 C 92 94, 28 94, 4 48 Z"/>' },
  space_station: { name: 'star', shift: 0, svg: `<polygon class="swoop-shape" points="${starPoints(60, 53, 52, 33)}"/>` },
  dino_valley: { name: 'egg', shift: 0, svg: '<ellipse class="swoop-shape" cx="60" cy="49" rx="44" ry="45"/><circle class="swoop-detail" cx="30" cy="26" r="5"/><circle class="swoop-detail" cx="92" cy="68" r="6"/><circle class="swoop-detail" cx="84" cy="22" r="3.5"/>' },
  arctic_expedition: { name: 'ice', shift: 0, svg: '<polygon class="swoop-shape" points="6,48 33,4 87,4 114,48 87,92 33,92"/>' },
  castle_quest: { name: 'shield', shift: 0, svg: '<path class="swoop-shape" d="M12 6 H108 V44 C108 70 86 86 60 92 C34 86 12 70 12 44 Z"/>' },
};

// Start screen: what to do, best score, Start.
export function showSwoopStart(child, { onBack, game = MATHS_SWOOP }) {
  applyTheme(child.theme);
  const reopen = () => showSwoopStart(child, { onBack, game });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  show(screen({ title: game.title, onBack },
    el('div', { class: 'card qf-card centre-text game-start' },
      el('p', { class: 'lead' }, game.lead),
      el('p', { class: 'muted' }, `How many can you get in ${SWOOP_SECONDS} seconds?`),
      bestNote,
      el('button', { class: 'btn btn-wide btn-big', onclick: () => playSwoop(child, { best, onExit: reopen, game }) },
        icon('bolt'), el('span', {}, 'Start')))));

  getBestScore({ childId: child.id, activity: game.activity }).then((score) => {
    best = score;
    if (score) bestNote.replaceChildren(icon('star'), `Your best: ${score}`);
    else if (score === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  });
}

async function playSwoopNow(child, { best, onExit, game = MATHS_SWOOP }) {
  applyTheme(child.theme);
  const loading = showLoading(onExit);
  const startLevel = await savedLevel(child, game.levelTopics, undefined, game.subject);
  if (loading && !document.body.contains(loading)) return; // Went back while loading.

  const tracker = createLevelTracker(startLevel);
  const session = gameSession({ child, activity: game.activity, topicId: game.topic, subject: game.subject });
  const shape = SHAPES[themeKey(child.theme)];
  const asked = new Set();
  let timeLeft = SWOOP_SECONDS * 1000;
  let paused = false;
  let over = false;
  let locked = false;
  let score = 0;
  let firstTry = 0;
  let q = null;
  let attempts = 0;
  let shownAt = 0;
  let bubbles = [];

  const scoreEl = el('span', { class: 'round-score' }, '0 right');
  const clock = el('span', { class: 'activity-count' }, `${SWOOP_SECONDS}s`);
  const fill = el('span', { class: 'time-fill' });
  const promptEl = el('p', { class: 'question-prompt' });
  const sky = el('div', { class: `swoop-sky swoop-${shape.name}${game.skyClass ? ` ${game.skyClass}` : ''}`, role: 'group', 'aria-label': 'Answers' });

  const node = backTo(el('div', { class: 'screen activity swoop' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, scoreEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body swoop-body' },
      el('div', { class: 'time-bar' }, fill),
      el('div', { class: 'question-card swoop-card' },
        el('div', { class: 'question-line' },
          promptEl,
          canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => q && speak(spokenForm(q.say || q.prompt)) }, icon('speaker')) : null)),
      sky)), exit);
  show(node);

  function makeBubble(value, lane, dir, x) {
    const label = String(value);
    const svg = `<svg viewBox="0 0 120 96" aria-hidden="true"${dir > 0 && shape.name === 'fish' ? ' style="transform:scaleX(-1)"' : ''}>${shape.svg}</svg>`;
    const inner = el('span', { class: 'swoop-inner', html: svg });
    inner.append(el('span', { class: 'swoop-num', style: `transform:translateX(${shape.shift * (dir > 0 ? -1 : 1)}px)` }, label));
    const btn = el('button', { class: `swoop-bubble swoop-len-${Math.min(6, label.length)}`, 'aria-label': label }, inner);
    const b = { value, lane, dir, x, btn, gone: false, phase: Math.random() * Math.PI * 2 };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(b); });
    btn.addEventListener('click', (e) => { if (e.detail === 0) tap(b); }); // keyboard
    sky.append(btn);
    b.w = btn.offsetWidth || 120;
    b.h = btn.offsetHeight || 96;
    return b;
  }

  function nextSum() {
    if (over) return;
    stopSpeaking();
    q = game.question(tracker.level, child);
    for (let tries = 1; asked.has(q.id) && tries < REPEAT_TRIES; tries += 1) q = game.question(tracker.level, child);
    asked.add(q.id);
    attempts = 0;
    locked = false;
    shownAt = performance.now();
    promptEl.textContent = q.prompt;
    if (child.auto_read_aloud && canSpeak()) speak(spokenForm(q.say || q.prompt));
    promptEl.closest('.question-card').dataset.questionId = q.id;

    // Clear the last answers, then float in the new ones: one per lane, spread across the sky.
    bubbles.forEach((b) => { if (!b.btn.classList.contains('swoop-pop')) b.btn.classList.add('swoop-fade'); setTimeout(() => b.btn.remove(), 300); });
    const values = shuffle(q.options);
    const width = sky.clientWidth || 360;
    const flip = Math.random() < 0.5 ? 1 : -1;
    const offsets = shuffle([0.05, 0.3, 0.55, 0.8]);
    bubbles = values.map((v, lane) => {
      const dir = lane % 2 ? -flip : flip;
      const b = makeBubble(v, lane, dir, 0);
      b.x = Math.max(0, (width - b.w) * offsets[lane]);
      place(b);
      return b;
    });
  }

  function place(b) {
    const height = sky.clientHeight || 360;
    const laneH = height / LANES;
    const y = laneH * b.lane + (laneH - b.h) / 2 + Math.sin(b.phase) * 6;
    b.btn.style.transform = `translate(${b.x.toFixed(1)}px, ${Math.max(0, y).toFixed(1)}px)`;
  }

  function tap(b) {
    if (over || paused || locked || b.gone) return;
    if (game.same(b.value, q.answer)) {
      locked = true;
      b.gone = true;
      b.btn.classList.add('swoop-pop');
      playCorrect();
      score += 1;
      if (attempts === 0) firstTry += 1;
      scoreEl.textContent = `${score} right`;
      const timeMs = Math.round(performance.now() - shownAt);
      session.record({
        questionId: q.id, prompt: q.prompt, answer: String(q.answer), given: String(q.answer),
        topicId: game.topic, level: q.level, correct: true, attempts: attempts + 1, timeMs,
      });
      tracker.add({ correct: attempts === 0, timeMs });
      setTimeout(nextSum, 350);
      return;
    }
    attempts += 1;
    b.gone = true;
    b.btn.classList.add('swoop-wobble');
    b.btn.setAttribute('aria-disabled', 'true');
    playWrong();
    setTimeout(() => b.btn.remove(), 500);
    timeLeft -= PENALTY_MS;
    const minus = el('span', { class: 'swoop-minus', role: 'status' }, '-2 seconds');
    sky.querySelectorAll('.swoop-minus').forEach((n) => n.remove());
    sky.append(minus);
    setTimeout(() => minus.remove(), 900);
  }

  let last = performance.now();
  function frame(now) {
    if (over) return;
    if (!document.body.contains(sky)) { over = true; stopSpeaking(); return; } // Left the screen another way.
    const dt = Math.min(100, now - last); // a pause (app in the background) does not eat the clock
    last = now;
    if (!paused) {
      timeLeft -= dt;
      fill.style.width = `${Math.max(0, (timeLeft / (SWOOP_SECONDS * 1000)) * 100)}%`;
      clock.textContent = `${Math.max(0, Math.ceil(timeLeft / 1000))}s`;
      if (timeLeft <= 0) { finish(); return; }
      const width = sky.clientWidth || 360;
      bubbles.forEach((b) => {
        if (b.gone) return;
        const speed = (width + b.w) / CROSS_SECONDS;
        b.x += (b.dir * speed * dt) / 1000;
        b.phase += dt / 400;
        // Floated away: comes back from the other side after a short gap.
        if (b.dir > 0 && b.x > width) b.x = -b.w - Math.random() * b.w * 1.5;
        if (b.dir < 0 && b.x < -b.w) b.x = width + Math.random() * b.w * 1.5;
        place(b);
      });
    }
    requestAnimationFrame(frame);
  }

  function levels() { return { [game.topic]: tracker.level }; }

  async function exit() {
    if (over) return;
    paused = true;
    const sure = await confirmStop();
    if (!sure || over) { paused = false; return; }
    over = true;
    stopSpeaking();
    session.save({ finished: false, stars: starsFor({ right: score, finished: false }), levels: levels(), details: { score } });
    onExit();
  }

  function finish() {
    if (over) return;
    over = true;
    stopSpeaking();
    const known = typeof best === 'number';
    const isNew = known && score > best && score > 0;
    const stars = session.results.length ? starsFor({ right: score, finished: true, newBest: isNew }) : 0;
    const saving = session.save({ finished: true, stars, levels: levels(), details: { score } });
    const total = session.results.length;
    const message = END_MESSAGES.find((m) => total && firstTry / total >= m.min) || END_MESSAGES[END_MESSAGES.length - 1];
    showGameEnd({
      child,
      title: message.text,
      lines: [
        el('p', { class: 'end-score' }, `You got ${score} right in ${SWOOP_SECONDS} seconds`),
        bestLine({ isNew, first: best === 0, text: known && best > 0 ? `Your best is ${best}` : null }),
        ...familyLines({ child, game, session, saving }),
      ],
      stars,
      saving,
      onAgain: () => playSwoop(child, { best: known ? Math.max(best, score) : best, onExit, game }),
      onExit,
    });
  }

  nextSum();
  requestAnimationFrame((t) => { last = t; frame(t); });
}

// Checks the daily time limit and quiet hours first.
export const playSwoop = guarded(playSwoopNow);
