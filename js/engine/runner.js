// Runs an activity: shows questions one at a time, checks answers, gives feedback,
// adjusts difficulty, saves progress, then shows the end screen. Shared by every subject.
//
// runActivity({
//   child, subject: 'maths', activity: 'practice', title: 'Adding',
//   topicId: 'maths.y4.addition',  topic the activity practises (used for saved level)
//   topic: { expectedLevels, startLevel },  optional topic settings (see js/engine/adaptive.js)
//   saveLevels: { topicId: level }, optional levels to save when not adaptive (mixed practice)
//   mode: 'practice' (untimed, hint then explanation) or 'quickfire' (one try, moves on),
//   count: 10,                     number of questions
//   secondsPerQuestion: 6,         optional time limit per question (quick-fire only)
//   roundSeconds: 60,              optional beat-the-clock round: as many as possible in the time (count is ignored)
//   best: 12,                      optional previous best score, shown on the end screen
//   details: { setting: 'auto' },  optional extra details saved with the session
//   silent: true,                  times tables check style: no feedback or sounds during, no speaker
//   pauseSeconds: 3,               with silent: pause between questions
//   review: true,                  end screen lists every question, right or wrong, and facts to practise
//   perfectBonus: true,            extra stars for getting every question right (times tables check)
//   speaker: true,                 with silent: still show the speaker (spelling test)
//   reviewCard: (results) => node, with review: draw the list a different way
//   playAgain: () => {},           used by "Play again" instead of repeating this config
//   perRight: 2,                   stars per right answer if not the usual 1 (reading)
// A question with again: true is marked as one missed last time (lessons).
// A question with passage: { id, title, text, poem } shows the text beside or above it (reading).
// The passage is only read aloud when its speaker is tapped.
//   adaptive: true,                false = fixed difficulty (for example quick-fire by year group)
//   level: 4,                      fixed level when adaptive is false
//   nextQuestion: ({ index, level }) => question   (see js/engine/questions.js)
//   onExit: () => {}               back to the subject page
// Lessons (js/screens/lessons/lesson.js) also use these, all optional:
//   result: ({ right, total, finished }) => ({ title, titleId, lines, bonusStars, againLabel, payload })
//     title and titleId replace the end message, lines are extra end screen nodes, bonusStars are
//     added to the stars shown (paid separately in payload), againLabel renames Play again, and
//     payload is merged into what is saved (its details are added to the saved details).
// })
import { houseLine } from '../screens/house-line.js';
import { el, show, confirmBox, backTo } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { renderCharacter } from '../avatar.js';
import { isCorrect, answerText } from './questions.js';
import { makeInput } from './inputs.js';
import { createWorkings } from './workings.js';
import { playCorrect, playWrong, playFinish } from './sounds.js';
import { createLevelTracker, expectedLevel, clampLevel } from './adaptive.js';
import { canSpeak, speak, stopSpeaking, spokenForm } from './voice.js';
import { getTopicProgress, localDay } from '../data/progress.js';
import { saveOrKeep } from '../data/outbox.js';
import { newId } from '../data/ids.js';
import { starsFor, addStarsLocally } from '../data/rewards.js';
import { checkBadges } from '../data/badge-check.js';
import { showNewBadges } from '../screens/badge-popup.js';
import { guardPlay, checkAfterPlay } from '../screens/limits.js';
import { PRAISE, SECOND_TRY, TRY_AGAIN, ANSWER_IS, TIME_UP, END_MESSAGES, pick } from '../data/feedback-messages.js';

const PAUSE_CORRECT = { practice: 1200, quickfire: 600 };
const PAUSE_WRONG_QUICKFIRE = 1800;
const ROUND_PAUSE_CORRECT = 400;
const ROUND_PAUSE_WRONG = 1200;
const ROUND_MAX = 200;
// No repeats in a round: if a question has already been asked, make a new one (up to this many tries).
const REPEAT_TRIES = 20;

// A picture drawn by the question's content code (trusted SVG markup, never user input).
function picture(svg) {
  const box = el('div', { class: 'question-picture', 'aria-hidden': 'true' });
  box.innerHTML = svg;
  return box;
}

// A speaker button that reads the given text aloud.
function speakerButton(text, hidden = false) {
  if (hidden || !canSpeak()) return null;
  return el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(text)) }, icon('speaker'));
}

async function startingLevel(config) {
  const { child } = config;
  if (config.adaptive === false) return clampLevel(config.level ?? expectedLevel(child.year_group, config.topic));
  try {
    const row = await getTopicProgress(child.id, config.subject, config.topicId);
    if (row) return clampLevel(Number(row.level));
  } catch {
    // Offline: start at the expected level for the year group.
  }
  return clampLevel(config.topic?.startLevel ?? expectedLevel(child.year_group, config.topic));
}

// Every question with a tick or cross, plus the facts that were wrong.
function reviewCard(results) {
  const wrong = [...new Set(results.filter((r) => !r.correct).map((r) => `${r.prompt.replace(/\s*=\s*\?$/, '')} = ${r.answer}`))];
  return el('div', { class: 'card review-card' },
    wrong.length
      ? el('div', {}, el('h2', {}, 'Facts to practise'), el('div', { class: 'review-facts' }, ...wrong.map((f) => el('span', { class: 'review-fact' }, f))))
      : el('h2', {}, 'Every answer right. Brilliant!'),
    el('h2', { class: 'review-heading' }, 'Your answers'),
    el('ol', { class: 'review-list' }, ...results.map((r) => el('li', { class: r.correct ? 'review-ok' : 'review-wrong' },
      icon(r.correct ? 'check' : 'cross'),
      el('span', { class: 'review-q' }, r.prompt.replace(/\s*=\s*\?$/, '')),
      el('span', { class: 'review-a' }, r.correct ? `= ${r.answer}` : `${r.given === null ? 'no answer' : `you said ${r.given}`}, answer ${r.answer}`)))));
}

// Checks the daily time limit and quiet hours first (see js/screens/limits.js).
export function runActivity(config) {
  return guardPlay(config.child, () => startActivity(config), { onBack: config.onExit });
}

async function startActivity(config) {
  const { child, mode = 'practice' } = config;
  const round = Boolean(config.roundSeconds);
  const count = round ? ROUND_MAX : (config.count || 10);
  applyTheme(child.theme);
  const loading = backTo(el('div', { class: 'screen' }, el('main', { class: 'screen-body centre-text' }, el('p', { class: 'bar-note' }, 'Getting ready'))), config.onExit);
  show(loading);

  const level = await startingLevel(config);
  if (!document.body.contains(loading)) return; // Went back while loading.
  const tracker = createLevelTracker(level, { quickfire: mode === 'quickfire', secondsPerQuestion: config.secondsPerQuestion });

  const state = {
    sessionId: newId(),
    index: 0,
    results: [],
    startedAt: new Date(),
    saved: false,
    asked: new Set(),
    roundEndsAt: null,
    over: false,
  };
  let cleanup = () => {};
  let roundTimer = null;

  function stop() {
    cleanup();
    cleanup = () => {};
    stopSpeaking();
  }

  function stopRound() {
    clearTimeout(roundTimer);
    roundTimer = null;
  }

  // Stars for this activity (also used on the end screen).
  function earned(finished) {
    if (!state.results.length) return 0; // nothing answered, so nothing is saved
    const right = state.results.filter((r) => r.correct).length;
    const newBest = typeof config.best === 'number' && right > config.best && right > 0;
    const perfect = Boolean(config.perfectBonus) && right === state.results.length && right > 0;
    return starsFor({ right, finished, newBest, perfect, perRight: config.perRight });
  }

  function save(finished) {
    if (state.saved || !state.results.length) return Promise.resolve(false);
    state.saved = true;
    const endedAt = new Date();
    const stars = earned(finished);
    const right = state.results.filter((r) => r.correct).length;
    const outcome = config.result ? config.result({ right, total: state.results.length, finished }) : {};
    const extra = outcome.payload || {};
    const bonus = outcome.bonusStars || 0;
    if (stars + bonus > 0) addStarsLocally(child.id, stars + bonus);
    return saveOrKeep({
      ...extra,
      stars: { id: newId(), amount: stars },
      sessionId: state.sessionId,
      childId: child.id,
      subject: config.subject,
      activity: config.activity || mode,
      topicId: config.topicId || null,
      mode,
      finished,
      startedAt: state.startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - state.startedAt) / 1000)),
      day: localDay(state.startedAt),
      results: state.results,
      levels: config.adaptive === false || !config.topicId ? (config.saveLevels || {}) : { [config.topicId]: tracker.level },
      details: { ...(config.details || {}), ...(extra.details || {}) },
    });
  }

  async function exit() {
    const sure = await confirmBox({
      title: 'Stop now?',
      text: 'Your answers so far will still count.',
      confirmLabel: 'Stop',
      cancelLabel: 'Keep going',
    });
    if (!sure || state.over) return;
    state.over = true;
    stopRound();
    stop();
    save(false);
    config.onExit();
  }

  // Reading: the passage stays on screen, and keeps its scroll position between questions.
  function passageBox(p) {
    const box = el('section', { class: `passage${p.poem ? ' passage-poem' : ''}`, 'aria-label': p.title },
      el('div', { class: 'passage-head' }, el('h2', {}, p.title), speakerButton(`${p.title}. ${p.text.replace(/^## (.+)$/gm, '$1.')}`)),
      // A paragraph starting with ## is a subheading (information texts).
      ...p.text.split('\n\n').map((part) => (part.startsWith('## ') ? el('h3', {}, part.slice(3)) : el('p', {}, part))));
    box.addEventListener('scroll', () => { state.passageScroll = box.scrollTop; }, { passive: true });
    return box;
  }
  function restorePassageScroll() {
    const box = document.querySelector('.passage');
    if (box && state.passageScroll) box.scrollTop = state.passageScroll;
  }

  function askNext() {
    stop();
    if (state.over) return;
    if (state.index >= count) { finish(); return; }
    if (round && !state.roundEndsAt) {
      state.roundEndsAt = Date.now() + config.roundSeconds * 1000;
      roundTimer = setTimeout(finish, config.roundSeconds * 1000);
    }
    let q = config.nextQuestion({ index: state.index, level: tracker.level });
    for (let tries = 1; state.asked.has(q.id) && tries < REPEAT_TRIES; tries += 1) {
      q = config.nextQuestion({ index: state.index, level: tracker.level });
    }
    state.asked.add(q.id);
    showQuestion(q);
  }

  function showQuestion(q) {
    let attempts = 0;
    let done = false;
    let timer = null;
    let countdown = null;
    const shownAt = performance.now();

    const feedback = el('div', { class: 'feedback', 'aria-live': 'assertive' });
    const input = makeInput(q, answer);
    // Year 2 also hears the choices, after the question. readChoices: false marks the questions
    // where hearing them would give the answer away or be no help (spelling, grammar, punctuation).
    const readText = child.year_group === 2 && q.type === 'choice' && q.readChoices !== false
      ? `${q.say || q.prompt} ${q.choices.map((c) => `${String(c).replace(/[.!?]+$/, '')}.`).join(' ')}`
      : q.say || q.prompt;
    const timeBar = config.secondsPerQuestion || round ? el('div', { class: 'time-bar' }, el('span', { class: 'time-fill' })) : null;
    const rightSoFar = state.results.filter((r) => r.correct).length;
    const clock = round ? el('span', { class: 'activity-count' }) : null;
    let ticker = null;
    const lookBox = q.look ? el('div', { class: 'card centre-text look-card', hidden: true }) : null;
    const questionCard = el('div', { class: `question-card${q.picture ? ' has-picture' : ''}`, 'data-question-id': q.id },
      q.again ? el('p', { class: 'question-again', 'data-audio-id': 'lesson.again' }, 'You missed this one last time') : null,
      q.picture ? picture(q.picture) : null,
      el('div', { class: 'question-line' },
        // Smaller text for long questions, and sooner when a picture and the number pad share the screen.
        el('p', { class: `question-prompt${q.prompt.length > (q.picture && q.type === 'number' ? 28 : 40) ? ' question-long' : ''}` }, q.prompt),
        speakerButton(readText, config.silent && !config.speaker)));

    cleanup = () => {
      clearTimeout(timer);
      clearTimeout(countdown);
      clearInterval(ticker);
      input.destroy();
    };

    let work = null; // the workings paper (maths only)
    const back = () => { if (work && work.isOpen()) work.close(); else exit(); };
    show(backTo(el('div', { class: 'screen activity' },
      el('header', { class: 'bar' },
        el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
        round
          ? el('div', { class: 'activity-progress activity-round' },
            el('span', { class: 'round-score' }, `${rightSoFar} right`), clock)
          : el('div', { class: 'activity-progress' },
            el('span', { class: 'activity-count' }, `${state.index + 1} of ${count}`),
            el('span', { class: 'progress-track' }, el('span', { class: 'progress-fill', style: `width:${(state.index / count) * 100}%` }))),
        el('span', { class: 'bar-spacer' })),
      q.passage
        ? el('main', { class: 'screen-body activity-body has-passage' },
          passageBox(q.passage),
          el('div', { class: 'reading-q' }, questionCard, input.node, feedback))
        : el('main', { class: 'screen-body activity-body' },
          timeBar,
          questionCard,
          lookBox,
          input.node,
          feedback)), back));
    // Not on timed or quick-fire questions, where the clock would run on behind it (Scott).
    if (config.subject === 'maths' && mode !== 'quickfire' && !round && !config.secondsPerQuestion) work = createWorkings(input.node.parentNode);
    if (q.passage) restorePassageScroll();

    // Read the question out straight away if the parent has turned this on for the child.
    // Spelling dictation is always read out, because the words are the question.
    if ((q.alwaysSay || (child.auto_read_aloud && !config.silent)) && canSpeak()) speak(spokenForm(readText));

    // Look, cover, write: show the word until the child taps Cover, then let them type it.
    function showLook() {
      input.lock();
      input.node.hidden = true;
      questionCard.hidden = true;
      lookBox.replaceChildren(
        el('div', { class: 'question-line' },
          el('p', { class: 'look-word' }, q.look),
          speakerButton(q.say)),
        el('p', { class: 'look-sentence' }, q.lookSentence),
        el('button', { class: 'btn btn-wide cover-btn', onclick: hideLook }, 'Cover it'));
      lookBox.hidden = false;
    }
    function hideLook() {
      lookBox.hidden = true;
      lookBox.replaceChildren();
      feedback.className = 'feedback';
      feedback.replaceChildren();
      questionCard.hidden = false;
      input.node.hidden = false;
      input.unlock();
    }
    if (q.look) showLook();

    if (round) {
      // The bar and clock show the time left in the whole round.
      const fill = timeBar.firstChild;
      const left = () => Math.max(0, state.roundEndsAt - Date.now());
      const tick = () => { clock.textContent = `${Math.ceil(left() / 1000)}s`; };
      fill.style.width = `${(left() / (config.roundSeconds * 1000)) * 100}%`;
      fill.style.transitionDuration = `${left() / 1000}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = '0'; }));
      tick();
      ticker = setInterval(tick, 250);
    } else if (timeBar) {
      // Start the shrinking bar on the next frame so the animation runs.
      const fill = timeBar.firstChild;
      fill.style.transitionDuration = `${config.secondsPerQuestion}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => fill.classList.add('time-running')));
      countdown = setTimeout(() => answer(null, true), config.secondsPerQuestion * 1000);
    }

    function record(correct, given = null) {
      const result = {
        questionId: q.id,
        prompt: q.prompt,
        answer: answerText(q),
        given,
        topicId: q.topicId || config.topicId,
        level: q.level ?? tracker.level,
        correct,
        attempts,
        timeMs: Math.round(performance.now() - shownAt),
        ...(q.kind ? { kind: q.kind } : {}),
      };
      state.results.push(result);
      if (config.adaptive !== false) tracker.add(result);
    }

    function next(delay) {
      timer = setTimeout(() => { state.index += 1; askNext(); }, delay);
    }

    function say(cls, ...content) {
      feedback.className = `feedback ${cls}`;
      feedback.replaceChildren(...content.filter(Boolean));
      feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // Hint or explanation panel: the text, one speaker button that reads all of it, and any buttons.
    function panel(lines, ...after) {
      const text = lines.map(([, t]) => t).join(' ');
      return [el('div', { class: 'feedback-line' },
        el('div', { class: 'feedback-words' }, ...lines.map(([cls, t, id]) => el('p', { class: cls, 'data-audio-id': id || '' }, t))),
        speakerButton(text)), ...after];
    }

    // Stop the per-question time bar where it is once an answer is given.
    function freezeBar() {
      if (!timeBar || round) return;
      const fill = timeBar.firstChild;
      fill.style.width = getComputedStyle(fill).width;
      fill.style.transition = 'none';
    }

    function answer(value, timedOut = false) {
      if (done) return;
      attempts += 1;
      freezeBar();

      // Times tables check: no feedback, submit whatever is typed when time runs out, short pause, next.
      if (config.silent) {
        done = true;
        clearTimeout(countdown);
        const given = timedOut && input.current ? input.current() : value;
        input.lock();
        record(given !== null && isCorrect(q, given), given);
        say('feedback-neutral', el('p', { class: 'feedback-text' }, 'Get ready for the next one'));
        next((config.pauseSeconds ?? 3) * 1000);
        return;
      }

      const right = !timedOut && isCorrect(q, value);

      if (right) {
        done = true;
        clearTimeout(countdown);
        input.lock();
        playCorrect();
        // Only a right answer at the first try counts as right. Getting it on the second try
        // (after the hint) is praised, but it is saved as wrong, so a topic cannot be mastered
        // by guessing twice.
        const firstTry = attempts === 1;
        const p = firstTry ? pick(PRAISE) : SECOND_TRY;
        say('feedback-ok', el('p', { class: 'feedback-title', 'data-audio-id': p.id }, p.text));
        record(firstTry, value);
        next(round ? ROUND_PAUSE_CORRECT : PAUSE_CORRECT[mode] || 1200);
        return;
      }

      playWrong();

      if (mode === 'quickfire') {
        done = true;
        clearTimeout(countdown);
        input.lock();
        say('feedback-wrong',
          timedOut ? el('p', { class: 'feedback-title', 'data-audio-id': TIME_UP.id }, TIME_UP.text) : null,
          el('p', { class: 'feedback-answer' }, `${ANSWER_IS.text} ${answerText(q)}`));
        record(false, timedOut ? null : value);
        next(round ? ROUND_PAUSE_WRONG : PAUSE_WRONG_QUICKFIRE);
        return;
      }

      // Look, cover, write: one more look at the word, then try again.
      if (q.look && attempts === 1) {
        showLook();
        say('feedback-hint', el('p', { class: 'feedback-title' }, 'Nearly. Have another look.'));
        return;
      }

      // Practice: one more try with a hint, then the worked explanation.
      if (attempts === 1) {
        input.markWrong(value);
        input.unlock();
        say('feedback-hint', ...panel([
          ['feedback-title', TRY_AGAIN.text, TRY_AGAIN.id],
          ...(q.hint ? [['feedback-text', q.hint, `${q.id}.hint`]] : []),
        ]));
        return;
      }

      done = true;
      input.lock();
      record(false, value);
      say('feedback-wrong', ...panel([
        ['feedback-answer', `${ANSWER_IS.text} ${answerText(q)}`, ANSWER_IS.id],
        ...(q.explanation ? [['feedback-text', q.explanation, `${q.id}.explanation`]] : []),
      ], el('button', { class: 'btn', onclick: () => { state.index += 1; askNext(); } }, 'Next')));
    }
  }

  function finish() {
    if (state.over) return;
    state.over = true;
    stopRound();
    stop();
    const saving = save(true);
    const right = state.results.filter((r) => r.correct).length;
    const total = state.results.length;
    const outcome = config.result ? config.result({ right, total, finished: true }) : {};
    const found = END_MESSAGES.find((m) => total && right / total >= m.min) || END_MESSAGES[END_MESSAGES.length - 1];
    const message = outcome.title ? { text: outcome.title, id: outcome.titleId } : found;
    playFinish();
    const score = round ? `You got ${right} right in ${config.roundSeconds} seconds` : `You got ${right} out of ${total}`;
    const review = config.review ? (config.reviewCard || reviewCard)(state.results) : null;
    let bestLine = null;
    if (typeof config.best === 'number') {
      bestLine = right > config.best
        ? el('p', { class: 'end-best end-best-new' }, icon('star'), config.best > 0 ? 'New best score!' : 'Your first score!')
        : el('p', { class: 'end-best' }, `Your best is ${config.best}`);
    }

    const stars = earned(true) + (outcome.bonusStars || 0);
    const starLine = el('p', { class: 'end-stars' }, icon('star'), el('span', { class: 'end-stars-count' }, '+0'), ' stars');

    show(backTo(el('div', { class: 'screen activity-end' },
      el('main', { class: `screen-body end-body${review ? ' end-review' : ''}` },
        renderCharacter(child.avatar, { className: 'end-character' }),
        el('div', { class: 'card centre-text end-card' },
          el('h2', { class: 'end-title', 'data-audio-id': message.id }, message.text),
          el('p', { class: 'end-score' }, score),
          bestLine,
          ...(outcome.lines || []),
          stars > 0 ? starLine : null,
          el('div', { class: 'row end-actions' },
            el('button', { class: 'btn btn-ghost', onclick: config.onExit }, 'Finish'),
            el('button', { class: 'btn', onclick: config.playAgain || (() => runActivity({ ...config, best: typeof config.best === 'number' ? Math.max(config.best, right) : config.best })) }, outcome.againLabel || 'Play again'))),
        review)), config.onExit));

    // Count the stars up for a little celebration.
    const countEl = starLine.querySelector('.end-stars-count');
    let shown = 0;
    const step = Math.max(1, Math.ceil(stars / 25));
    const counter = setInterval(() => {
      shown = Math.min(stars, shown + step);
      countEl.textContent = `+${shown}`;
      if (shown >= stars) clearInterval(counter);
    }, 40);

    // Once saved, award any new badges and show them while the end screen is still up.
    const endScreen = document.querySelector('.activity-end');
    checkAfterPlay(child, { saving, row: endScreen.querySelector('.end-actions'), endNode: endScreen, onExit: config.onExit });
    // House points for the family's jar (learning only; nothing shows for a game or without the jar).
    saving.then(() => houseLine(child, { subject: config.subject, activity: config.activity || mode, questions: total, finished: true }))
      .then((line) => { if (line && document.body.contains(endScreen)) endScreen.querySelector('.end-actions').before(line); }).catch(() => {});
    saving.then((ok) => (ok ? checkBadges(child) : [])).then((fresh) => {
      if (fresh.length && document.body.contains(endScreen)) showNewBadges(fresh);
    });

    // onSaved(card): after a finished activity is saved, while its end screen is still up.
    if (config.onSaved) saving.then((ok) => { if (ok && document.body.contains(endScreen)) config.onSaved(endScreen.querySelector('.end-card')); });

    // onFinish may return { start, main }: a "Next lesson" button for the end screen (lessons).
    const next = config.onFinish ? config.onFinish({ ...state, right, total, level: tracker.level, stars }) : null;
    if (next) {
      const row = endScreen.querySelector('.end-actions');
      if (next.main) row.lastChild.classList.add('btn-ghost');
      row.append(el('button', { class: `btn end-next${next.main ? '' : ' btn-ghost'}`, onclick: next.start }, 'Next lesson'));
    }
  }

  askNext();
}
