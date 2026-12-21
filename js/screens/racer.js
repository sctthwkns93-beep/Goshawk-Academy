// Times tables racer: the first hall arcade game (design in app/arcade-design.md, 21 Dec 2026).
// Answer 12 times tables questions by tapping 1 of 3 answers. Each right answer runs the child's
// character one step down the track; a wrong tap makes them stumble for a moment. The other lanes
// hold "ghosts" (the child's own best run and their brothers' and sisters' best runs, replayed step
// by step), and computer pupils fill any lanes left. Times go on the family leaderboard (Part B).
import { el, show, backTo, confirmBox, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { characterOf, characterSheets, characterPreview } from '../world/character.js';
import { WALKER } from '../world/sprites.js';
import { playCorrect, playWrong, playTick, playWhoosh } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { getChildren } from '../data/family.js';
import { localDay } from '../data/progress.js';
import { accentOf, accentShades } from '../data/accent.js';
import { readRaces, bestRace, thisWeek, leaderboard, raceStars, starsToday, RACER_ACTIVITY } from '../data/racer.js';
import { RACER, makeQuestions, pupilSplits, progressAt, timeText } from '../content/racer.js';

const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
const COUNT_MS = 700; // each step of the 3, 2, 1, Go countdown
const LANES = 4; // the child plus 3 rivals

async function playRacerNow(child, { onExit, rng = Math.random }) {
  const loading = showLoading(onExit);
  let mine, pupils, family, races;
  try {
    family = await getChildren().catch(() => [child]);
    if (!family.some((c) => c.id === child.id)) family = [child, ...family];
    [mine, pupils, races] = await Promise.all([
      characterSheets(characterOf(child)),
      Promise.all(RACER.pupils.map((p) => characterSheets(p.look))),
      readRaces(family.map((c) => c.id)).catch(() => null), // offline: no ghosts or best time, the race still runs
    ]);
  } catch {
    if (document.body.contains(loading)) loading.querySelector('.bar-note').textContent = 'Could not load the race. Check the internet connection.';
    return;
  }
  if (!document.body.contains(loading)) return; // Went back while it was loading.

  const past = races ? races.filter((r) => r.childId === child.id) : null;
  const best = past ? bestRace(past) : null;
  const weekRaces = races ? thisWeek(races) : [];
  const accent = accentShades(accentOf(child));
  const youColour = accent ? accent.base : '#ffd34d';

  // ---- Race state ----
  const questions = makeQuestions(rng);
  // Lanes, top to bottom. The child runs in the bottom lane, nearest the answer buttons.
  const runners = [];
  const full = (r) => r && r.splits.length === RACER.questions;
  // 1. The child's own best ever run.
  if (full(best)) runners.push({ name: 'Your best', sheets: mine, splits: best.splits, ghost: true });
  // 2. Each brother or sister: their best this week, or their best ever if they have not raced this week.
  const others = [];
  for (const sib of family.filter((c) => c.id !== child.id)) {
    const theirs = races ? races.filter((r) => r.childId === sib.id) : [];
    const pick = bestRace(thisWeek(theirs).filter(full)) || bestRace(theirs.filter(full));
    if (pick) others.push({ sib, race: pick });
  }
  others.sort((a, b) => a.race.ms - b.race.ms);
  const ghostLooks = await Promise.all(others.slice(0, LANES - 1 - runners.length)
    .map((o) => characterSheets(characterOf(o.sib)).catch(() => null)));
  others.slice(0, ghostLooks.length).forEach((o, i) => {
    if (ghostLooks[i]) runners.push({ name: o.sib.nickname, sheets: ghostLooks[i], splits: o.race.splits, ghost: true });
  });
  // 3. Computer pupils fill the lanes left.
  RACER.pupils.slice(0, LANES - 1 - runners.length).forEach((p) => {
    runners.push({ name: p.name, sheets: pupils[RACER.pupils.indexOf(p)], splits: pupilSplits(p.pace, rng) });
  });
  runners.push({ name: 'You', sheets: mine, splits: [], you: true, shown: 0 });
  const me = runners[runners.length - 1];
  let state = 'intro'; // intro, countdown, race, done
  let raceT = 0; // ms since Go
  let countT = 0;
  let qIndex = 0;
  let stumbleUntil = -1;
  let wrong = 0;
  const missed = [];
  let finishMs = 0;
  let paused = false;
  let over = false;
  let startedAt = null;
  let saved = false;
  const sessionId = newId();

  // ---- Screen ----
  const countEl = el('span', { class: 'round-score' }, `Question 1 of ${RACER.questions}`);
  const clock = el('span', { class: 'activity-count' }, timeText(0));
  const canvas = el('canvas', { class: 'racer-canvas', 'aria-hidden': 'true' });
  const bigCount = el('div', { class: 'racer-count', hidden: true, 'aria-live': 'assertive' });
  const qText = el('p', { class: 'racer-q', 'aria-live': 'polite' }, '');
  const buttons = [0, 1, 2].map((i) => el('button', { class: 'racer-choice', disabled: true, onclick: () => answer(i) }, ''));
  const note = el('p', { class: 'racer-note', role: 'status' }, '\u00a0');

  const intro = el('div', { class: 'racer-intro card centre-text' },
    el('h2', {}, 'Times tables racer'),
    el('p', { 'data-audio-id': 'racer.intro.1' }, `Answer ${RACER.questions} times tables as fast as you can. Every right answer runs you further down the track.`),
    el('p', { 'data-audio-id': 'racer.intro.2' }, 'Tap the right answer. A wrong answer makes you trip over!'),
    best ? el('p', { class: 'racer-best' }, icon('star'), `Your best time: ${timeText(best.ms)}`) : null,
    runners.some((r) => r.ghost) ? el('p', { class: 'racer-ghost-note' }, 'See-through runners are ghosts of the best races so far.') : null,
    el('div', { class: 'row' },
      races ? el('button', { class: 'btn btn-ghost', onclick: () => showBoard() }, 'Leaderboard') : null,
      el('button', { class: 'btn', onclick: begin }, 'Ready, steady...')));

  const stage = el('div', { class: 'racer-stage' }, canvas, bigCount, intro);
  const node = backTo(el('div', { class: 'screen activity racer' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, countEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body racer-body' },
      stage,
      el('div', { class: 'racer-panel' }, qText, el('div', { class: 'racer-choices' }, ...buttons), note))), exit);
  show(node);

  // ---- Drawing: the canvas is drawn at full screen resolution, sprites scaled with sharp pixels ----
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, px = 1, top = 0, laneH = 0, x0 = 0, x1 = 0;
  const crowd = Array.from({ length: 90 }, () => ({ x: rng(), y: rng(), c: ['#ff7a59', '#ffd34d', '#2ec4b6', '#5ab4e0', '#ffffff', '#c38bff'][Math.floor(rng() * 6)] }));

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = stage.clientWidth || 360, h = stage.clientHeight || 300;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    W = canvas.width; H = canvas.height;
    // One sprite pixel: as big as fits 4 lanes of a 32 pixel tall runner, a whole number for sharp pixels.
    const lanes = runners.length;
    px = Math.max(1, Math.floor(H / ((lanes * 22 + 30) * 1)));
    px = Math.max(1, Math.min(px, Math.floor(W / 150)));
    laneH = 22 * px;
    top = H - lanes * laneH - 6 * px;
    x0 = 34 * px;
    x1 = W - 24 * px;
  }

  function draw() {
    layout();
    ctx.imageSmoothingEnabled = false;
    // Stands and crowd.
    ctx.fillStyle = '#1d2b45';
    ctx.fillRect(0, 0, W, top);
    for (const d of crowd) {
      ctx.fillStyle = d.c;
      ctx.fillRect(Math.round(d.x * W), Math.round(d.y * (top - 6 * px)), 2 * px, 2 * px);
    }
    ctx.fillStyle = '#4cb86b';
    ctx.fillRect(0, top - 4 * px, W, 4 * px);
    // Track lanes.
    ctx.fillStyle = '#c8553d';
    ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i <= runners.length; i++) ctx.fillRect(0, top + i * laneH, W, px);
    ctx.fillStyle = '#4cb86b';
    ctx.fillRect(0, top + runners.length * laneH + px, W, H);
    // Start line and the chequered finish line.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x0, top, 2 * px, runners.length * laneH);
    const sq = 3 * px;
    for (let y = top, row = 0; y < top + runners.length * laneH; y += sq, row++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (row + c) % 2 ? '#1d1b2a' : '#ffffff';
        ctx.fillRect(x1 + c * sq, y, sq, Math.min(sq, top + runners.length * laneH - y));
      }
    }
    // Runners, top lane first so lower runners overlap the heads behind them.
    ctx.font = `700 ${Math.max(11, 5 * px)}px Lexend, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    runners.forEach((r, i) => drawRunner(r, i));
  }

  function progressOf(r) {
    if (r.you) return r.shown;
    if (state === 'intro' || state === 'countdown') return 0;
    return progressAt(r.splits, raceT);
  }

  function drawRunner(r, lane) {
    const p = progressOf(r);
    const feet = top + (lane + 1) * laneH - 2 * px;
    const cx = x0 + p * (x1 - x0);
    const sw = WALKER.w * px, sh = WALKER.h * px;
    const moving = state === 'race' && (r.you ? Math.abs(r.target - r.shown) > 0.0005 : p < 1);
    const stumbling = r.you && raceT < stumbleUntil;
    const t = performance.now();
    const frame = moving ? Math.floor(t / 90) % 6 : Math.floor(t / 180) % 6;
    const sheet = moving ? r.sheets.run : r.sheets.idle;
    ctx.save();
    if (r.ghost) ctx.globalAlpha = 0.55;
    ctx.translate(Math.round(cx), Math.round(feet));
    if (stumbling) ctx.rotate(0.5);
    ctx.drawImage(sheet, frame * WALKER.w, 0, WALKER.w, WALKER.h, -sw / 2, -sh, sw, sh);
    ctx.restore();
    if (stumbling) {
      ctx.fillStyle = '#ffd34d';
      for (let k = 0; k < 3; k++) {
        const a = t / 200 + k * 2.1;
        ctx.fillRect(Math.round(cx + Math.cos(a) * 9 * px), Math.round(feet - sh - 2 * px + Math.sin(a) * 3 * px), 2 * px, 2 * px);
      }
    }
    // Name tag beside the runner's head.
    const label = r.name;
    const tw = ctx.measureText(label).width + 8 * px;
    const th = 8 * px;
    const lx = Math.round(Math.max(tw / 2 + 2, cx - sw / 2 - tw / 2 - px));
    const ly = Math.round(feet - sh + 8 * px);
    ctx.fillStyle = r.you ? youColour : 'rgba(29,27,42,0.8)';
    ctx.fillRect(Math.round(lx - tw / 2), Math.round(ly - th / 2), Math.round(tw), th);
    ctx.fillStyle = r.you ? '#1d1b2a' : '#ffffff';
    ctx.fillText(label, lx, ly + px / 2);
  }

  // ---- Flow ----
  function begin() {
    intro.remove();
    startedAt = new Date();
    state = 'countdown';
    countT = 0;
    playTick();
    showCount('3');
  }

  function showCount(text) {
    bigCount.hidden = false;
    bigCount.textContent = text;
    bigCount.classList.remove('pop');
    void bigCount.offsetWidth; // restart the pop animation
    bigCount.classList.add('pop');
  }

  function go() {
    state = 'race';
    raceT = 0;
    showCount('Go!');
    playWhoosh({ length: 0.6, volume: 0.12 });
    setTimeout(() => { if (state !== 'countdown') bigCount.hidden = true; }, 600);
    showQuestion();
  }

  function showQuestion() {
    const q = questions[qIndex];
    qText.textContent = `${q.text} =`;
    qText.setAttribute('data-audio-id', q.id);
    countEl.textContent = `Question ${qIndex + 1} of ${RACER.questions}`;
    buttons.forEach((b, i) => {
      b.textContent = String(q.choices[i]);
      b.disabled = false;
      b.classList.remove('is-wrong', 'is-right');
      b.tried = false;
    });
  }

  function restButtons(on) {
    buttons.forEach((b) => { b.disabled = on || b.tried; });
  }

  function answer(i) {
    if (state !== 'race' || paused || raceT < stumbleUntil) return;
    const q = questions[qIndex];
    const b = buttons[i];
    if (!b || b.disabled) return;
    if (q.choices[i] === q.answer) {
      playCorrect();
      me.splits.push(Math.round(raceT));
      me.target = me.splits.length / RACER.questions;
      qIndex += 1;
      note.textContent = '\u00a0';
      if (qIndex >= RACER.questions) { finishRace(); return; }
      showQuestion();
    } else {
      playWrong();
      wrong += 1;
      if (!missed.includes(q.id)) missed.push(q.id);
      b.tried = true;
      b.classList.add('is-wrong');
      stumbleUntil = raceT + RACER.stumbleMs;
      note.textContent = 'Oops! You tripped. Try again in a moment.';
      restButtons(true);
    }
  }

  function finishRace() {
    state = 'done';
    finishMs = Math.round(raceT);
    buttons.forEach((b) => { b.disabled = true; });
    qText.textContent = 'Finished!';
    clock.textContent = timeText(finishMs);
    const place = 1 + runners.filter((r) => !r.you && r.splits[r.splits.length - 1] < finishMs).length;
    // Stars: worked out from what was known when the race loaded (offline: today's cap still applies
    // to races kept on this device, which readRaces includes).
    const weekBest = bestRace(weekRaces);
    const isNew = !best || finishMs < best.ms;
    const topWeek = !weekBest || finishMs < weekBest.ms;
    const stars = raceStars({ ms: finishMs, myBest: best, weekBest, earnedToday: races ? starsToday(races, child.id) : 0 });
    const saving = saveRace(true, place, stars);
    if (races) races.push({ childId: child.id, ms: finishMs, splits: me.splits.slice(), at: startedAt.toISOString(), stars });
    setTimeout(() => { if (!over) showEnd({ place, saving, stars, isNew, topWeek }); }, 1400);
  }

  function showEnd({ place, saving, stars, isNew, topWeek }) {
    over = true;
    const capped = stars === 0;
    showGameEnd({
      child,
      title: place === 1 ? 'You won the race!' : `You came ${PLACES[place - 1]}!`,
      lines: [
        el('p', { class: 'end-score' }, `Your time: ${timeText(finishMs)}`),
        past && !best ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Your first race!') : null,
        past && best ? bestLine({ isNew, first: false, text: `Your best time: ${timeText(best.ms)}` }) : null,
        races && topWeek && family.length > 1 ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Fastest in the family this week!') : null,
        el('p', { class: 'end-score' }, wrong === 0 ? 'A perfect run with no trips!' : `You tripped ${wrong} ${wrong === 1 ? 'time' : 'times'}.`),
        capped ? el('p', { class: 'end-score muted' }, "You've earned today's racing stars. Race again for fun, or to beat your time!") : null,
        races ? el('button', { class: 'btn btn-ghost', onclick: () => showBoard() }, 'Leaderboard') : null,
      ],
      stars,
      saving,
      onAgain: () => playRacer(child, { onExit, rng }),
      onExit,
    });
  }

  // Saves the race (time for the daily limit, and for a finished race its time and step times).
  // Safe to call twice. Kept on the device and sent later if the connection is down.
  function saveRace(finished, place = null, stars = 0) {
    if (saved || !startedAt) return Promise.resolve(false);
    saved = true;
    const endedAt = new Date();
    if (stars > 0) addStarsLocally(child.id, stars);
    return saveOrKeep({
      stars: { id: newId(), amount: stars },
      sessionId,
      childId: child.id,
      subject: 'plaza',
      activity: RACER_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: finished
        ? { time_ms: finishMs, seconds: Math.round(finishMs / 100) / 10, splits: me.splits, wrong, place, stars, questions: questions.map((q) => q.id), missed }
        : { reached: qIndex, wrong, missed },
    });
  }

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    if (state === 'done') { over = true; stopAll(); onExit(); return; } // already saved
    paused = true;
    const sure = await confirmBox({ title: 'Stop the race?', text: 'This race will not get a time.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (!sure || over) { paused = false; return; }
    over = true;
    stopAll();
    saveRace(false);
    onExit();
  }

  // The family leaderboard, in a pop-up: this week (resets on Monday) or all time.
  function showBoard() {
    let tab = 'week';
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
    const forget = openPopup(close);
    const list = el('ol', { class: 'racer-board' });
    const tabs = ['week', 'all'].map((t) => el('button', { class: 'racer-tab', 'aria-pressed': String(t === tab), onclick: () => { tab = t; fill(); } }, t === 'week' ? 'This week' : 'All time'));
    function fill() {
      tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(['week', 'all'][i] === tab)));
      const rows = leaderboard(family, tab === 'week' ? thisWeek(races) : races);
      list.replaceChildren(...rows.map((row, i) => {
        const pic = el('span', { class: 'racer-board-pic', 'aria-hidden': 'true' });
        characterPreview(characterOf(row.child)).then((c) => pic.append(c)).catch(() => {});
        return el('li', { class: `racer-board-row${row.child.id === child.id ? ' is-me' : ''}` },
          el('span', { class: 'racer-board-pos' }, row.race ? (i === 0 ? icon('star') : String(i + 1)) : '-'),
          pic,
          el('span', { class: 'racer-board-name' }, row.child.nickname),
          el('span', { class: 'racer-board-time' }, row.race ? timeText(row.race.ms) : 'No race yet'));
      }));
    }
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Leaderboard' },
      el('div', { class: 'dialog racer-board-card' },
        el('h2', {}, 'Leaderboard'),
        el('div', { class: 'racer-tabs' }, ...tabs),
        list,
        el('p', { class: 'hint' }, 'The weekly board starts again every Monday.'),
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'Close'))));
    fill();
    document.body.append(overlay);
  }

  // Keys 1, 2 and 3 pick an answer on a laptop.
  const onKey = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (document.querySelector('.overlay')) return; // a pop-up is open
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i >= 0) answer(i);
  };
  window.addEventListener('keydown', onKey);
  function stopAll() { window.removeEventListener('keydown', onKey); }

  // ---- Game loop ----
  let last = 0;
  me.target = 0;
  function frame(t) {
    if (!document.body.contains(node)) { stopAll(); return; }
    // Long gaps (the app hidden, a slow device) count as a short step so the race stays fair.
    const dt = Math.min(100, last ? t - last : 16);
    last = t;
    if (!paused) {
      if (state === 'countdown') {
        countT += dt;
        const step = Math.floor(countT / COUNT_MS);
        const shownStep = ['3', '2', '1'].indexOf(bigCount.textContent);
        if (step >= 3) go();
        else if (step !== shownStep) { playTick(); showCount(String(3 - step)); }
      } else if (state === 'race' || state === 'done') {
        if (state === 'race') {
          raceT += dt;
          clock.textContent = timeText(raceT);
          if (stumbleUntil > 0 && raceT >= stumbleUntil) {
            stumbleUntil = -1;
            note.textContent = '\u00a0';
            restButtons(false);
          }
        } else {
          raceT += dt; // the computer pupils finish their run after the child
        }
        // The child's runner catches up with their answers at running speed.
        const speed = (1 / RACER.questions) / 0.32;
        const gap = me.target - me.shown;
        me.shown = gap > 0 ? Math.min(me.target, me.shown + Math.max(speed, gap * 4) * dt / 1000) : me.target;
      }
    }
    draw();
    requestAnimationFrame(frame);
  }

  if (window.__racerTest) {
    window.__racer = {
      get state() { return state; }, get raceT() { return raceT; }, get qIndex() { return qIndex; }, get wrong() { return wrong; },
      get question() { return questions[qIndex]; }, get finishMs() { return finishMs; }, runners, questions, showBoard,
      // Tap the right (or a wrong) answer for the current question.
      tap(right = true) {
        const q = questions[qIndex];
        const i = q.choices.findIndex((c) => (right ? c === q.answer : c !== q.answer && !buttons[q.choices.indexOf(c)].tried));
        buttons[i].click();
      },
    };
  }
  requestAnimationFrame((t) => { last = t; frame(t); });
}

// Checks the daily time limit and quiet hours first.
export const playRacer = guarded(playRacerNow);
