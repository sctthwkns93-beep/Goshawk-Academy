// Lab Rush: an arcade sorting game for the Science room (design in app/arcade-design.md, 22 Dec 2026).
// Crates roll along a belt. The one nearest the end is lit up: tap the bin it belongs in before it
// drops off. After every few crates the bins change. 60 seconds a go. A wrong bin costs 2 of them
// and shows why; the clock then waits until the child has read it, so slow readers lose nothing extra.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playWrong, playCorrect, playWhoosh, playCoins, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { readLabGoes, bestLab, LAB_ACTIVITY } from '../data/lab-rush.js';
import { LAB_RUSH as S, labSets, labCrates, crossTime } from '../content/lab-rush.js';
import { loadImages, PROPS } from '../world/sprites.js';

const pointsText = (n) => `${n} ${n === 1 ? 'point' : 'points'}`;

async function playLabRushNow(child, { onExit, rng = Math.random }) {
  const loading = showLoading(onExit);
  const family = await familyOf(child);
  const goes = await readLabGoes(family.map((c) => c.id)).catch(() => null); // offline: no best score or leaderboard, the game still runs
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const best = goes ? bestLab(goes.filter((g) => g.childId === child.id)) : null;
  const weekBest = goes ? bestLab(thisWeek(goes)) : null;

  // ---- State ----
  let state = 'intro'; // intro, bins (new bins are showing), belt, why (a reason is showing), done
  let sets = labSets(child.year_group, rng);
  let set = null;
  let queue = []; // crates of this set still to come
  let crates = []; // on the belt, front one first: { item, node, x (0 to 1) }
  let binsLeft = 0;
  let timeLeft = S.seconds * 1000;
  let score = 0;
  let right = 0;
  let wrong = 0;
  let missed = 0;
  let run = 0; // right in a row
  let bestRun = 0;
  const slips = []; // { item, bin } for each one that went wrong or dropped off
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  const sessionId = newId();

  // ---- Screen ----
  const scoreEl = el('span', { class: 'round-score' }, '0 points');
  const clock = el('span', { class: 'activity-count' }, `${S.seconds}s`);
  const fill = el('span', { class: 'time-fill' });
  const target = el('p', { class: 'rain-target' });
  const title = el('h2', { class: 'lab-title', 'aria-live': 'polite' });
  const belt = el('div', { class: 'lab-belt' });
  const axel = el('canvas', { class: 'lab-axel', 'aria-hidden': 'true' });
  const streak = el('div', { class: 'lab-streak', 'aria-hidden': 'true' }, ...Array.from({ length: S.streak }, () => el('i', {})));
  const flash = el('div', { class: 'rain-flash lab-flash', 'aria-hidden': 'true' });
  const bins = el('div', { class: 'lab-bins' });
  const why = el('div', { class: 'lab-why', role: 'alertdialog', 'aria-label': 'Why', hidden: true });
  drawAxel();

  const intro = gameIntro({
    className: 'lab-intro', title: 'Lab Rush', family, goes, pickBest: bestLab, text: (g) => pointsText(g.score),
    lines: [
      ['lab.intro.1', 'Crates roll along the belt. Tap the right bin for the glowing crate before it drops off!'],
      ['lab.intro.2', `You have ${S.seconds} seconds. A wrong bin costs you 2 seconds. Get ${S.streak} right in a row for ${S.streakBonus} bonus points.`],
    ],
    best: best ? `Your best score: ${best.score}` : null,
    start: 'Start', onStart: begin, startClass: 'lab-start', openBoard: () => showBoard(),
  });

  const node = backTo(el('div', { class: 'screen activity rain lab' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, scoreEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body rain-body lab-body' },
      el('div', { class: 'time-bar' }, fill),
      weekBest ? target : null,
      title,
      el('div', { class: 'lab-stage' }, axel, streak, belt, flash),
      bins,
      why,
      intro)), exit);
  show(node);

  // Dr Axel watches from beside the belt.
  function drawAxel() {
    loadImages().then((images) => {
      const p = PROPS.dr_axel;
      axel.width = p.w;
      axel.height = p.h;
      const g = axel.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(images[p.sheet || 'props'], p.sx, p.sy, p.w, p.h, 0, 0, p.w, p.h);
    }).catch(() => axel.remove());
  }

  // ---- Flow ----
  function begin() {
    wakeSound();
    intro.remove();
    startedAt = new Date();
    newBins();
  }

  function newBins() {
    if (!sets.length) sets = labSets(child.year_group, rng).filter((s) => s !== set);
    set = sets.shift();
    queue = labCrates(set, rng);
    state = 'bins';
    binsLeft = S.newBinsMs;
    title.textContent = set.title;
    title.classList.add('is-new');
    bins.replaceChildren(...set.groups.map((g, i) => {
      const b = el('button', { class: `lab-bin lab-bin-${i + 1}` }, el('span', {}, g.name));
      // On touch, not on release, so the answer counts the moment it is tapped.
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); sortInto(g.key, b); });
      b.addEventListener('click', (e) => { if (e.detail === 0) sortInto(g.key, b); }); // keyboard and switch control
      return b;
    }));
    bins.classList.add('is-new');
    playWhoosh({ length: 0.5, volume: 0.06 });
  }

  function drawScore() {
    scoreEl.textContent = pointsText(score);
    const lit = run % S.streak;
    [...streak.children].forEach((dot, i) => dot.classList.toggle('on', i < lit));
    drawTarget();
  }

  // The family's best score this week, until this go passes it.
  function drawTarget() {
    if (!weekBest) return;
    const holder = family.find((c) => c.id === weekBest.childId);
    const ahead = score > weekBest.score;
    target.classList.toggle('is-ahead', ahead);
    target.textContent = ahead ? "You're in the lead this week!"
      : `Score to beat this week: ${weekBest.score} (${weekBest.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})`;
  }

  function drawClock() {
    const left = Math.max(0, timeLeft);
    clock.textContent = `${Math.ceil(left / 1000)}s`;
    fill.style.width = `${(left / (S.seconds * 1000)) * 100}%`;
  }

  function flashText(words, good) {
    flash.textContent = words;
    flash.classList.toggle('is-good', good);
    flash.classList.remove('on');
    void flash.offsetWidth; // restart the animation
    flash.classList.add('on');
  }

  // ---- Crates ----
  function addCrate() {
    const item = queue.shift();
    const crate = { item, x: 0, node: el('div', { class: 'lab-crate' }, el('span', {}, item.word)) };
    belt.append(crate.node);
    crates.push(crate);
    place(crate);
    lightFront();
  }

  // x 0 is fully off the left edge, x 1 is just dropping off the right one.
  function place(c) {
    const w = belt.clientWidth || 390;
    const size = c.node.offsetWidth || 140;
    c.node.style.transform = `translateX(${Math.round(c.x * (w + size * 0.4) - size)}px)`;
  }

  function lightFront() {
    crates.forEach((c, i) => c.node.classList.toggle('is-front', i === 0));
  }

  function sortInto(key, bin) {
    if (state !== 'belt' || paused || !crates.length) return;
    const crate = crates[0];
    // Wait until the crate has rolled into view, so nobody guesses before they can read it.
    if (crate.x < 0.14) return;
    if (crate.item.group !== key) {
      wrong += 1;
      slip(crate, false);
      return;
    }
    crates.shift();
    lightFront();
    right += 1;
    run += 1;
    bestRun = Math.max(bestRun, run);
    score += 1;
    toBin(crate, bin);
    axel.classList.remove('hop');
    void axel.offsetWidth;
    axel.classList.add('hop');
    if (run % S.streak === 0) {
      score += S.streakBonus;
      flashText(`${run} in a row! +${S.streakBonus}`, true);
      playCoins(3);
    } else playTick();
    drawScore();
  }

  // The crate hops into its bin.
  function toBin(crate, bin) {
    const from = crate.node.getBoundingClientRect();
    const to = bin.getBoundingClientRect();
    crate.node.classList.remove('is-front');
    crate.node.classList.add('is-right');
    crate.node.style.transform += ` translate(${Math.round(to.left + to.width / 2 - from.left - from.width / 2)}px, ${Math.round(to.top - from.top)}px) scale(0.35)`;
    bin.classList.remove('is-hit');
    void bin.offsetWidth;
    bin.classList.add('is-hit');
    setTimeout(() => crate.node.remove(), 300);
  }

  // A wrong bin (costs 2 seconds) or a crate that dropped off (its time is already lost).
  function slip(crate, dropped) {
    crates.shift();
    lightFront();
    crate.node.remove();
    run = 0;
    const group = set.groups.find((g) => g.key === crate.item.group);
    if (!slips.some((s) => s.item === crate.item)) slips.push({ item: crate.item, bin: group.name });
    playWrong();
    if (!dropped) {
      timeLeft -= S.penaltyMs;
      drawClock();
    }
    drawScore();
    if (timeLeft <= 0) { finish(); return; }
    state = 'why';
    const shownAt = performance.now();
    // A tap meant for a bin must not close the reason before it has been seen.
    const go = el('button', { class: 'btn', onclick: () => {
      if (performance.now() - shownAt < 500 || paused) return;
      why.hidden = true;
      state = 'belt';
    } }, 'Carry on');
    why.replaceChildren(el('div', { class: 'card lab-why-card' },
      el('p', { class: 'lab-why-top' }, dropped ? 'It got away!' : 'Not that one: -2 seconds'),
      el('p', { class: 'lab-why-item' }, crate.item.word, el('span', { class: `lab-why-bin lab-bin-${set.groups.indexOf(group) + 1}` }, group.name)),
      el('p', { class: 'lab-why-text', 'data-audio-id': crate.item.id }, crate.item.reason),
      go));
    why.hidden = false;
    go.focus({ preventScroll: true });
  }

  function finish() {
    if (over) return;
    over = true;
    state = 'done';
    stopAll();
    playCorrect();
    const isNew = !best || score > best.score;
    const topWeek = score > 0 && (!weekBest || score > weekBest.score);
    // Nothing for a go with no points, so leaving it running never earns stars.
    const stars = score > 0 ? arcadeStars({ isNew, topWeek, earnedToday: goes ? starsToday(goes, child.id) : null }) : 0;
    const saving = save(true, stars);
    if (goes) goes.push({ childId: child.id, score, at: startedAt.toISOString(), stars });
    showGameEnd({
      child,
      title: goes && topWeek && family.length > 1 ? 'Top of the board!' : right >= 20 ? 'Super scientist!' : right >= 10 ? 'Great sorting!' : 'Good try!',
      lines: [
        el('p', { class: 'end-score' }, `You scored ${pointsText(score)}`),
        goes && (score > 0 || best) ? bestLine({ isNew, first: !best, text: best ? `Your best score: ${best.score}` : null }) : null,
        goes && topWeek && family.length > 1 ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Top score in the family this week!') : null,
        right ? el('p', { class: 'rain-words' }, `Sorted ${right}. Best run: ${bestRun} in a row.`) : null,
        slips.length ? el('div', { class: 'rain-words lab-slips' }, el('strong', {}, 'Look at these again:'),
          el('ul', {}, ...slips.slice(-4).map((s) => el('li', {}, s.item.reason)))) : null,
        score > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Lab Rush stars. Play again for fun, or to beat your score!") : null,
        goes ? boardButton(() => showBoard()) : null,
      ],
      stars,
      saving,
      onAgain: () => playLabRush(child, { onExit, rng }),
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
      activity: LAB_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      // slips: "bat: Mammal", as the parent area shows them.
      details: { score, right, wrong, missed, bestRun, slips: slips.map((s) => `${s.item.word}: ${s.bin}`), stars },
    });
  }

  const showBoard = () => showLeaderboard({ child, family, goes, pickBest: bestLab, text: (g) => pointsText(g.score) });

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true;
    const sure = await confirmBox({ title: 'Stop now?', text: 'This go will not get a score.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    if (!sure) { paused = false; return; }
    over = true;
    stopAll();
    save(false);
    onExit();
  }

  // On a laptop, 1, 2 and 3 are the bins.
  const onKey = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i < 0 || e.repeat || !set || !set.groups[i]) return;
    sortInto(set.groups[i].key, bins.children[i]);
  };
  window.addEventListener('keydown', onKey);
  function stopAll() { window.removeEventListener('keydown', onKey); }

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

  let roll = 0;
  function step(dt) {
    if (state === 'bins') {
      binsLeft -= dt;
      if (binsLeft > 0) return;
      state = 'belt';
      title.classList.remove('is-new');
      bins.classList.remove('is-new');
      return;
    }
    if (state !== 'belt') return;
    timeLeft -= dt;
    drawClock();
    if (timeLeft <= 0) { finish(); return; }
    // Bring the next crate up quickly when the front one is not in view yet, so nobody has to wait.
    const front = crates[0];
    const hurry = !front || front.x < 0.3 ? S.rush : 1;
    const move = (dt / crossTime(right)) * hurry;
    roll = (roll + move * (belt.clientWidth || 390)) % 40;
    belt.style.setProperty('--roll', `${roll.toFixed(1)}px`);
    for (const c of crates) { c.x += move; place(c); }
    if (queue.length && (!crates.length || crates[crates.length - 1].x >= S.gap)) addCrate();
    if (crates.length && crates[0].x >= 1) { missed += 1; slip(crates[0], true); return; }
    if (!crates.length && !queue.length) newBins();
  }

  if (window.__racerTest) {
    window.__lab = {
      get state() { return state; }, get score() { return score; }, get set() { return set; }, get crates() { return crates; }, get run() { return run; },
      get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, slips,
    };
  }
  drawClock();
  drawScore();
  requestAnimationFrame(frame);
}

// Checks the daily time limit and quiet hours first.
export const playLabRush = guarded(playLabRushNow);
