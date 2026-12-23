// Shared pieces for the mini games (Maths and English): starting level, saving, the "Stop now?" box and the end screen.
// Games save the same way as other activities (js/engine/runner.js), so stars, learning days,
// session history and badges all keep working.
import { el, show, confirmBox, backTo } from '../../../ui.js';
import { icon } from '../../../icons.js';
import { renderCharacter } from '../../../avatar.js';
import { playFinish } from '../../../engine/sounds.js';
import { clampLevel, expectedLevel } from '../../../engine/adaptive.js';
import { getTopicProgress, localDay } from '../../../data/progress.js';
import { saveOrKeep } from '../../../data/outbox.js';
import { addStarsLocally } from '../../../data/rewards.js';
import { checkBadges } from '../../../data/badge-check.js';
import { showNewBadges } from '../../badge-popup.js';
import { guardPlay, checkAfterPlay } from '../../limits.js';
import { practiceGoes, leadsWeek } from '../../../data/practice-boards.js';
import { familyOf, showLeaderboard, boardButton } from '../../arcade-board.js';

// Wraps a game's play function so the daily time limit and quiet hours are checked first.
export function guarded(play) {
  return (child, options) => guardPlay(child, () => play(child, options), { onBack: options.onExit });
}

export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}

// "Getting ready" while a game loads (has a back action so the device back button works).
// Returns the screen, so a game can tell if the child went back while it was loading.
export function showLoading(onBack) {
  const node = backTo(el('div', { class: 'screen' }, el('main', { class: 'screen-body centre-text' }, el('p', { class: 'bar-note' }, 'Getting ready'))), onBack);
  show(node);
  return node;
}

// The first saved level found among the topic IDs (in order), else the year group's expected level.
export async function savedLevel(child, topicIds, topic, subject = 'maths') {
  for (const id of topicIds) {
    try {
      const row = await getTopicProgress(child.id, subject, id);
      if (row) return clampLevel(Number(row.level));
    } catch {
      break; // Offline: use the expected level.
    }
  }
  return clampLevel(expectedLevel(child.year_group, topic));
}

// One game played. Collects results and saves them once.
// result: { questionId, prompt, answer, given, topicId, level, correct, attempts, timeMs }
export function gameSession({ child, activity, topicId = null, subject = 'maths' }) {
  const session = {
    id: newId(),
    startedAt: new Date(),
    results: [],
    saved: false,
    record(result) { session.results.push(result); },
    // stars: amount to award. levels: { topicId: level } to save. details: extra session details.
    save({ finished, stars = 0, levels = {}, details = {} }) {
      if (session.saved || !session.results.length) return Promise.resolve(false);
      session.saved = true;
      const endedAt = new Date();
      if (stars > 0) addStarsLocally(child.id, stars);
      return saveOrKeep({
        stars: { id: newId(), amount: stars },
        sessionId: session.id,
        childId: child.id,
        subject,
        activity,
        topicId,
        mode: 'game',
        finished,
        startedAt: session.startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        durationSeconds: Math.max(0, Math.round((endedAt - session.startedAt) / 1000)),
        day: localDay(session.startedAt),
        results: session.results,
        levels,
        details,
      });
    },
  };
  return session;
}

export function confirmStop() {
  return confirmBox({
    title: 'Stop now?',
    text: 'Your answers so far will still count.',
    confirmLabel: 'Stop',
    cancelLabel: 'Keep going',
  });
}

// End screen: goshawk, message, score lines, stars counting up, Finish and Play again.
// Badges are checked once saving is done and shown while the end screen is still up.
export function showGameEnd({ child, title, lines = [], stars = 0, saving, onAgain, onExit }) {
  playFinish();
  const starLine = el('p', { class: 'end-stars' }, icon('star'), el('span', { class: 'end-stars-count' }, '+0'), ' stars');
  const screenNode = backTo(el('div', { class: 'screen activity-end' },
    el('main', { class: 'screen-body end-body' },
      renderCharacter(child.avatar, { className: 'end-character' }),
      el('div', { class: 'card centre-text end-card' },
        el('h2', { class: 'end-title' }, title),
        ...lines.filter(Boolean),
        stars > 0 ? starLine : null,
        el('div', { class: 'row end-actions' },
          el('button', { class: 'btn btn-ghost', onclick: onExit }, 'Finish'),
          el('button', { class: 'btn', onclick: onAgain }, 'Play again'))))), onExit);
  show(screenNode);

  const countEl = starLine.querySelector('.end-stars-count');
  let shown = 0;
  const step = Math.max(1, Math.ceil(stars / 25));
  const counter = setInterval(() => {
    shown = Math.min(stars, shown + step);
    countEl.textContent = `+${shown}`;
    if (shown >= stars) clearInterval(counter);
  }, 40);

  checkAfterPlay(child, { saving, row: screenNode.querySelector('.end-actions'), endNode: screenNode, onExit });

  Promise.resolve(saving).then((ok) => (ok ? checkBadges(child) : [])).then((fresh) => {
    if (fresh.length && document.body.contains(screenNode)) showNewBadges(fresh);
  });
}

// The family part of a practice game's end screen: "Best in the family this week!" when it is, and
// the Leaderboard button. Read once this go is saved (or kept on the device), so it is always on the
// board. Left out when the parent switch is off; the button goes if the scores cannot be read.
export function familyLines({ child, game, session, saving }) {
  if (child.plaza_games_on === false || !session.results.length) return [];
  const top = el('p', { class: 'end-best end-best-new', hidden: '' }, icon('star'), 'Best in the family this week!');
  const read = Promise.resolve(saving).catch(() => false).then(async () => {
    const family = await familyOf(child);
    return { family, goes: await practiceGoes(game, family.map((c) => c.id)) };
  });
  const button = boardButton(async () => {
    const known = await read.catch(() => null);
    if (known && document.body.contains(button)) showLeaderboard({ child, ...known, pickBest: game.board.pick, text: game.board.text });
  });
  read.then(({ family, goes }) => { top.hidden = !(family.length > 1 && leadsWeek(game, goes, session.id)); })
    .catch(() => button.remove());
  return [top, button];
}

// A line on the end screen about the best score.
export function bestLine({ isNew, first, text }) {
  if (isNew) return el('p', { class: 'end-best end-best-new' }, icon('star'), first ? 'Your first score!' : 'New best!');
  return text ? el('p', { class: 'end-best' }, text) : null;
}
