// Flight to the Nest: the child's character hops along a winding path of 15 spaces to its nest.
// Each right answer moves one space forward. A wrong answer shows the answer and how to work it out,
// then the next question (the character never goes backwards). Fewest questions, then best time.
// Questions: a mix of the child's year topics (Topic practice), at each topic's saved level,
// nudged up or down by how the game is going.
import { el, show, screen, backTo } from '../../../ui.js';
import { icon } from '../../../icons.js';
import { applyTheme } from '../../../themes.js';
import { renderCharacter } from '../../../avatar.js';
import { isCorrect, answerText } from '../../../engine/questions.js';
import { makeInput } from '../../../engine/inputs.js';
import { playCorrect, playWrong } from '../../../engine/sounds.js';
import { createLevelTracker, clampLevel } from '../../../engine/adaptive.js';
import { canSpeak, speak, stopSpeaking, spokenForm } from '../../../engine/voice.js';
import * as MATHS_TOPICS from '../../../content/maths/topics/index.js';
import { getAllTopicProgress, getNestBest } from '../../../data/progress.js';
import { NEST_BOARD } from '../../../data/practice-boards.js';
import { starsFor } from '../../../data/rewards.js';
import { PRAISE, ANSWER_IS, pick } from '../../../data/feedback-messages.js';
import { showLoading, gameSession, confirmStop, showGameEnd, bestLine, familyLines, guarded } from './kit.js';

export const SPACES = 15;
const NUDGE_MID = 5; // the game's own level tracker starts here; its distance from 5 nudges every topic
const NUDGE_MAX = 2;
const REPEAT_TRIES = 20;
const FLY_MS = 900;

const INSTRUCTION = { id: 'maths.nest.instruction', text: 'Answer right to move one space. Reach the nest in as few questions as you can!' };
const NEST_END = { id: 'fb.nest.home', text: 'Home to the nest!' };

// The Maths version. English passes its own settings (js/screens/english/games.js).
// content: TOPICS, TOPIC_YEARS, TOPIC_START_LEVEL and topicQuestion(topic, level) for the subject.
export const MATHS_NEST = {
  title: 'Flight to the Nest',
  activity: 'game_nest',
  board: NEST_BOARD,
  subject: 'maths',
  content: MATHS_TOPICS,
  instruction: INSTRUCTION,
};

// Board: 16 points (start perch plus 15 spaces) in 4 rows, winding up to the nest at the top.
const VIEW_W = 400;
const VIEW_H = 250;
const COLS = [50, 150, 250, 350];
const ROWS = [218, 152, 86, 28];
const POINTS = Array.from({ length: SPACES + 1 }, (_, i) => {
  const row = Math.floor(i / 4);
  const col = row % 2 ? 3 - (i % 4) : i % 4;
  return [COLS[col], ROWS[row]];
});

function boardSvg() {
  let d = `M${POINTS[0][0]} ${POINTS[0][1]}`;
  for (let i = 1; i < POINTS.length; i += 1) {
    const [x0, y0] = POINTS[i - 1];
    const [x, y] = POINTS[i];
    // Bends at the end of each row, straight along it.
    d += y === y0 ? ` L${x} ${y}` : ` C${x0 + (x0 > 200 ? 46 : -46)} ${y0}, ${x + (x > 200 ? 46 : -46)} ${y}, ${x} ${y}`;
  }
  const spaces = POINTS.slice(1, SPACES).map(([x, y], n) => `<g class="nest-space" data-space="${n + 1}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y + 6}">${n + 1}</text></g>`).join('');
  const [sx, sy] = POINTS[0];
  const [nx, ny] = POINTS[SPACES];
  const start = `<g class="nest-start"><rect x="${sx - 24}" y="${sy + 8}" width="48" height="9" rx="4"/></g>`;
  const nest = `<g class="nest-home">
    <ellipse class="nest-egg" cx="${nx - 10}" cy="${ny - 4}" rx="9" ry="11"/><ellipse class="nest-egg" cx="${nx + 9}" cy="${ny - 5}" rx="9" ry="11"/>
    <path class="nest-bowl" d="M${nx - 38} ${ny - 2} Q${nx} ${ny + 34} ${nx + 38} ${ny - 2} Z"/>
    <path class="nest-twigs" d="M${nx - 36} ${ny + 2} L${nx + 30} ${ny + 10} M${nx - 30} ${ny + 12} L${nx + 36} ${ny + 2} M${nx - 20} ${ny + 18} L${nx + 22} ${ny + 16}"/></g>`;
  return `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" aria-hidden="true"><path class="nest-path" d="${d}"/>${start}${spaces}${nest}</svg>`;
}

function clockText(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function bestText(best) {
  return `${best.questions} questions in ${clockText(best.seconds)}`;
}

// Year group whose topics to use: the child's own, or the nearest that has topics so far.
function topicYear(child, TOPIC_YEARS) {
  if (TOPIC_YEARS.includes(child.year_group)) return child.year_group;
  return TOPIC_YEARS.reduce((b, y) => (Math.abs(y - child.year_group) < Math.abs(b - child.year_group) ? y : b), TOPIC_YEARS[0]);
}

// A question picture drawn by the topic code (trusted SVG markup, never user input).
function picture(svg) {
  const box = el('div', { class: 'question-picture', 'aria-hidden': 'true' });
  box.innerHTML = svg;
  return box;
}

// Start screen: what to do, best, Start.
export function showNestStart(child, { onBack, game = MATHS_NEST }) {
  applyTheme(child.theme);
  const reopen = () => showNestStart(child, { onBack, game });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  show(screen({ title: game.title, onBack },
    el('div', { class: 'card qf-card centre-text game-start' },
      el('p', { class: 'lead' }, 'Help your character reach the nest! Every right answer moves one space.'),
      el('p', { class: 'muted' }, `Reach the nest in ${SPACES} spaces, with as few questions as you can.`),
      bestNote,
      el('button', { class: 'btn btn-wide btn-big', onclick: () => playNest(child, { best, onExit: reopen, game }) },
        icon('compass'), el('span', {}, 'Start')))));

  getNestBest({ childId: child.id, activity: game.activity }).then((b) => {
    best = b;
    if (b) bestNote.replaceChildren(icon('star'), `Your best: ${bestText(b)}`);
    else if (b === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  });
}

async function playNestNow(child, { best, onExit, game = MATHS_NEST }) {
  applyTheme(child.theme);
  const { TOPICS, TOPIC_YEARS, TOPIC_START_LEVEL, topicQuestion } = game.content;
  const INSTRUCTION = game.instruction;
  const loading = showLoading(onExit);
  let progress = new Map();
  try { progress = await getAllTopicProgress(child.id, game.subject); } catch { /* Offline: start levels */ }
  if (!document.body.contains(loading)) return; // Went back while loading.

  const year = topicYear(child, TOPIC_YEARS);
  const topics = TOPICS.filter((t) => t.year === year);
  const savedLevels = new Map(topics.map((t) => [t.id, clampLevel(Number(progress.get(t.id)?.level ?? TOPIC_START_LEVEL))]));
  // Children outside the years with topics start a little easier (Year 3) or harder (Year 6).
  const tracker = createLevelTracker(NUDGE_MID + Math.max(-1, Math.min(1, child.year_group - year)));
  const session = gameSession({ child, activity: game.activity, topicId: null, subject: game.subject });
  const used = new Set();
  const asked = new Set();
  let lastTopic = null;
  let pos = 0;
  let over = false;
  let paused = false;
  let elapsed = 0;
  let tickAt = performance.now();

  const posEl = el('span', { class: 'round-score' }, `0 of ${SPACES}`);
  const clock = el('span', { class: 'activity-count' }, '0:00');
  const bird = el('div', { class: 'nest-bird' }, renderCharacter(child.avatar, { className: 'nest-char' }));
  const board = el('div', { class: 'nest-board', html: boardSvg() });
  board.append(bird);
  const area = el('div', { class: 'nest-question' });

  const node = backTo(el('div', { class: 'screen activity nest' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, posEl, clock),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body nest-body' },
      el('p', { class: 'nest-help', 'data-audio-id': INSTRUCTION.id }, INSTRUCTION.text),
      board,
      area)), exit);
  show(node);
  placeBird(false);

  // The clock counts up, and stops while "Stop now?" is open or the app is in the background.
  const ticker = setInterval(() => {
    const now = performance.now();
    const gap = Math.min(1000, now - tickAt);
    tickAt = now;
    if (over) { clearInterval(ticker); return; }
    if (!document.body.contains(board)) { over = true; clearInterval(ticker); stopSpeaking(); return; }
    if (!paused) elapsed += gap;
    clock.textContent = clockText(elapsed / 1000);
  }, 250);

  function placeBird(animate = true) {
    const [x, y] = POINTS[pos];
    bird.classList.toggle('nest-bird-fly', animate);
    bird.style.left = `${(x / VIEW_W) * 100}%`;
    bird.style.top = `${(y / VIEW_H) * 100}%`;
    board.querySelectorAll('.nest-space').forEach((g) => g.classList.toggle('nest-done', Number(g.dataset.space) <= pos));
    posEl.textContent = `${pos} of ${SPACES}`;
  }

  function nudge() { return Math.max(-NUDGE_MAX, Math.min(NUDGE_MAX, tracker.level - NUDGE_MID)); }

  function nextQuestion() {
    const choices = topics.filter((t) => t.id !== lastTopic);
    let q = null;
    for (let tries = 0; tries < REPEAT_TRIES && (!q || asked.has(q.id)); tries += 1) {
      const topic = pick(choices);
      q = topicQuestion(topic, clampLevel(savedLevels.get(topic.id) + nudge()));
    }
    asked.add(q.id);
    lastTopic = q.topicId;
    used.add(q.topicId);
    return q;
  }

  function askNext() {
    if (over) return;
    stopSpeaking();
    const q = nextQuestion();
    const shownAt = performance.now();
    let done = false;
    const feedback = el('div', { class: 'feedback', 'aria-live': 'assertive' });
    const input = makeInput(q, answer);
    area.replaceChildren(
      el('div', { class: `question-card${q.picture ? ' has-picture' : ''}`, 'data-question-id': q.id },
        q.picture ? picture(q.picture) : null,
        el('div', { class: 'question-line' },
          el('p', { class: `question-prompt${q.prompt.length > 40 ? ' question-long' : ''}` }, q.prompt),
          canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(q.say || q.prompt)) }, icon('speaker')) : null)),
      input.node,
      feedback);
    if (child.auto_read_aloud && canSpeak()) speak(spokenForm(q.say || q.prompt));

    function record(correct, given) {
      const result = {
        questionId: q.id, prompt: q.prompt, answer: answerText(q), given, topicId: q.topicId,
        level: q.level, correct, attempts: 1, timeMs: Math.round(performance.now() - shownAt),
      };
      session.record(result);
      tracker.add(result);
    }

    function answer(value) {
      if (done || over) return;
      done = true;
      input.lock();
      if (isCorrect(q, value)) {
        playCorrect();
        record(true, value);
        const p = pick(PRAISE);
        feedback.className = 'feedback feedback-ok';
        feedback.replaceChildren(el('p', { class: 'feedback-title', 'data-audio-id': p.id }, p.text));
        pos += 1;
        placeBird(true);
        setTimeout(() => { if (pos >= SPACES) finish(); else askNext(); }, FLY_MS);
        return;
      }
      playWrong();
      record(false, value);
      const lines = [[`${ANSWER_IS.text} ${answerText(q)}`, 'feedback-answer', ANSWER_IS.id]];
      if (q.explanation) lines.push([q.explanation, 'feedback-text', `${q.id}.explanation`]);
      feedback.className = 'feedback feedback-wrong';
      feedback.replaceChildren(
        el('div', { class: 'feedback-line' },
          el('div', { class: 'feedback-words' }, ...lines.map(([t, cls, id]) => el('p', { class: cls, 'data-audio-id': id }, t))),
          canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(lines.map(([t]) => t).join(' '))) }, icon('speaker')) : null),
        el('button', { class: 'btn', onclick: askNext }, 'Next question'));
      feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function levels() { return Object.fromEntries([...used].map((id) => [id, savedLevels.get(id)])); }
  function right() { return session.results.filter((r) => r.correct).length; }
  function details() { return { seconds: Math.round(elapsed / 1000), year: child.year_group, topics: [...used] }; }

  async function exit() {
    if (over) return;
    paused = true;
    const sure = await confirmStop();
    if (!sure || over) { paused = false; return; }
    over = true;
    clearInterval(ticker);
    stopSpeaking();
    session.save({ finished: false, stars: starsFor({ right: right(), finished: false }), levels: levels(), details: details() });
    onExit();
  }

  function finish() {
    if (over) return;
    over = true;
    clearInterval(ticker);
    stopSpeaking();
    const questions = session.results.length;
    const seconds = Math.round(elapsed / 1000);
    const known = Boolean(best) || best === 0;
    const isNew = known && (best === 0 || questions < best.questions || (questions === best.questions && seconds < best.seconds));
    const stars = starsFor({ right: right(), finished: true, newBest: isNew });
    const saving = session.save({ finished: true, stars, levels: levels(), details: details() });
    const after = known && (best === 0 || isNew) ? { questions, seconds } : best;
    showGameEnd({
      child,
      title: NEST_END.text,
      lines: [
        el('p', { class: 'end-score' }, `${questions} questions in ${clockText(seconds)}`),
        questions === SPACES ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Every answer right!') : null,
        bestLine({ isNew, first: best === 0, text: best ? `Your best is ${bestText(best)}` : null }),
        ...familyLines({ child, game, session, saving }),
      ],
      stars,
      saving,
      onAgain: () => playNest(child, { best: after, onExit, game }),
      onExit,
    });
  }

  askNext();
}

// Checks the daily time limit and quiet hours first.
export const playNest = guarded(playNestNow);
