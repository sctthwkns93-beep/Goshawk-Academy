// Sort it (Science Part C): pick a unit, then put 10 word cards into their groups.
// Tap a card, then tap its group. A right answer chimes and the card joins the group.
// A wrong answer moves the card to its right group, marked with a cross, and shows a short
// reason. There is no second try. Untimed. Score out of 10.
// Stars: 1 per right card, +5 for finishing, +10 for 10 out of 10 (STARS in js/data/rewards.js).
// A unit gets a tick once the child has had a perfect round in it.
// Saves like a game (kit.js), with activity science_sort and topic science.sort.y<year>.<unit>.
import { el, show, screen, backTo } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { playCorrect, playWrong } from '../../engine/sounds.js';
import { canSpeak, speak, stopSpeaking } from '../../engine/voice.js';
import { unitsFor, TOPIC_YEARS, TOPIC_EXPECTED_LEVEL } from '../../content/science/topics.js';
import { setsFor, sortRound, sortTopicId, SORT_ROUND } from '../../content/science/sort.js';
import { getSortTicks } from '../../data/sort.js';
import { starsFor } from '../../data/rewards.js';
import { END_MESSAGES } from '../../data/feedback-messages.js';
import { gameSession, confirmStop, showGameEnd, guarded } from '../maths/games/kit.js';
import { defaultYear } from './topics.js';

// The unit list: Year chips, then the year's five units, each with a tick after a perfect round.
export function showSortUnits(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shownYear = year || defaultYear(child);
  const reopen = () => showSortUnits(child, { onBack, year: shownYear });
  const marks = new Map();
  const rows = unitsFor(shownYear).map((u) => {
    const ready = setsFor(shownYear, u.key).length > 0;
    const mark = el('span', { class: 'topic-mark' });
    const row = el('button', {
      class: `topic-row${ready ? '' : ' activity-soon'}`,
      onclick: ready ? () => playSort(child, { year: shownYear, unit: u.key, onExit: reopen }) : undefined,
      'aria-disabled': ready ? null : 'true',
    },
      mark,
      el('span', { class: 'topic-name' }, u.short),
      el('span', { class: 'board-about' }, ready ? '' : 'Coming soon'));
    marks.set(sortTopicId(shownYear, u.key), { row, mark });
    return row;
  });

  show(screen({ title: 'Sort it', onBack },
    TOPIC_YEARS.length > 1 ? el('div', { class: 'chip-row topics-years' }, ...TOPIC_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shownYear),
      onclick: () => showSortUnits(child, { onBack, year: y }),
    }, `Year ${y}`))) : null,
    el('div', { class: 'card' },
      el('p', { class: 'sort-lead' }, 'Put each card in the right group. Get all 10 right for a tick.'),
      el('div', { class: 'topic-list areas-list' }, ...rows))));

  getSortTicks(child.id).then((ticks) => {
    if (!ticks) return;
    marks.forEach(({ row, mark }, id) => {
      if (!ticks.has(id)) return;
      row.classList.add('topic-done');
      mark.replaceChildren(icon('check'));
    });
  });
}

function playSortNow(child, { year, unit, onExit }) {
  applyTheme(child.theme);
  const round = sortRound(year, unit);
  if (!round) { onExit(); return; }
  const { set } = round;
  // Copies, so marking a card as placed never changes the shared word list for the next round.
  const items = round.items.map((it) => ({ ...it }));
  const topicId = sortTopicId(year, unit);
  const session = gameSession({ child, activity: 'science_sort', topicId, subject: 'science' });
  const groupNames = set.groups.map((g) => g.name.toLowerCase());
  const instruction = `Tap a card, then tap its group: ${listText(groupNames)}.`;

  let selected = null;
  let shownAt = Date.now();
  let right = 0;
  let placed = 0;
  let over = false;

  const countEl = el('span', { class: 'activity-count' }, `0 of ${SORT_ROUND}`);
  const scoreEl = el('span', { class: 'round-score' }, '0 right');
  const promptEl = el('p', { class: 'question-prompt sort-prompt' }, set.title);
  const noteEl = el('p', { class: 'sort-note' }, instruction);
  const feedback = el('div', { class: 'sort-feedback', 'aria-live': 'polite' });
  const pool = el('div', { class: 'sort-pool', role: 'group', 'aria-label': 'Cards to sort' });

  const groups = set.groups.map((g) => {
    const list = el('div', { class: 'sort-placed' });
    const box = el('button', { class: 'sort-group', 'aria-label': g.name, onclick: () => place(g) },
      el('span', { class: 'sort-group-name' }, g.name), list);
    return { ...g, box, list };
  });

  const cards = items.map((it) => {
    const btn = el('button', { class: `answer-btn sort-card${it.word.length > 24 ? ' sort-card-long' : ''}`, 'aria-pressed': 'false', onclick: () => choose(it) }, it.word);
    it.btn = btn;
    return btn;
  });
  pool.append(...cards);

  const node = backTo(el('div', { class: 'screen activity sort' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, scoreEl, countEl),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body sort-body' },
      el('div', { class: 'question-card sort-card-top' },
        el('div', { class: 'question-line' },
          el('div', { class: 'sort-heading' }, promptEl, noteEl),
          canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: sayCurrent }, icon('speaker')) : null),
        feedback),
      el('div', { class: `sort-groups sort-groups-${groups.length}` }, ...groups.map((g) => g.box)),
      pool)), exit);
  show(node);
  if (child.auto_read_aloud && canSpeak()) speak(`${set.title} ${instruction}`);

  function sayCurrent() {
    speak(selected ? `${selected.word}. Which group? ${listText(groupNames)}.` : `${set.title} ${instruction}`);
  }

  function choose(it) {
    if (over || it.done) return;
    selected = it;
    cards.forEach((b) => b.setAttribute('aria-pressed', String(b === it.btn)));
    node.classList.add('sort-picking');
    feedback.replaceChildren();
    if (child.auto_read_aloud && canSpeak()) speak(it.word);
  }

  function place(g) {
    if (over) return;
    if (!selected) {
      feedback.replaceChildren(el('p', { class: 'sort-hint' }, 'Tap a card first.'));
      return;
    }
    const it = selected;
    selected = null;
    node.classList.remove('sort-picking');
    it.done = true;
    it.btn.remove();
    const correct = it.group === g.key;
    const home = groups.find((x) => x.key === it.group);
    session.record({
      questionId: it.id,
      prompt: it.word,
      answer: home.name,
      given: g.name,
      topicId,
      level: TOPIC_EXPECTED_LEVEL,
      correct,
      attempts: 1,
      timeMs: Date.now() - shownAt,
    });
    shownAt = Date.now();
    placed += 1;
    if (correct) right += 1;
    home.list.append(el('span', { class: `sort-chip${correct ? '' : ' sort-chip-wrong'}` },
      icon(correct ? 'check' : 'cross'), el('span', {}, it.word)));
    flash(home.box);
    countEl.textContent = `${placed} of ${SORT_ROUND}`;
    scoreEl.textContent = `${right} right`;

    if (correct) {
      playCorrect();
      feedback.replaceChildren();
    } else {
      playWrong();
      feedback.replaceChildren(el('div', { class: 'feedback-line sort-why' },
        el('p', {}, el('strong', {}, `${capital(it.word)} goes in ${home.name.toLowerCase()}. `), it.reason),
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(it.reason) }, icon('speaker')) : null));
      if (child.auto_read_aloud && canSpeak()) speak(it.reason);
    }

    if (placed >= items.length) {
      // Last card: leave the reason on screen until the child is ready for the score.
      pool.replaceChildren(el('button', { class: 'btn sort-done', onclick: finish }, 'See my score'));
    }
  }

  function flash(box) {
    box.classList.remove('sort-flash');
    void box.offsetWidth; // restart the animation
    box.classList.add('sort-flash');
  }

  async function exit() {
    if (over) return;
    if (!session.results.length) { over = true; stopSpeaking(); onExit(); return; }
    const sure = await confirmStop();
    if (!sure || over) return;
    over = true;
    stopSpeaking();
    session.save({ finished: false, stars: starsFor({ right, finished: false }), levels: { [topicId]: TOPIC_EXPECTED_LEVEL }, details: details() });
    onExit();
  }

  function finish() {
    if (over) return;
    over = true;
    stopSpeaking();
    const perfect = right === SORT_ROUND;
    const stars = starsFor({ right, finished: true, perfect });
    const saving = session.save({ finished: true, stars, levels: { [topicId]: TOPIC_EXPECTED_LEVEL }, details: details() });
    const message = END_MESSAGES.find((m) => right / SORT_ROUND >= m.min) || END_MESSAGES[END_MESSAGES.length - 1];
    showGameEnd({
      child,
      title: message.text,
      lines: [
        el('p', { class: 'end-score' }, `You sorted ${right} out of ${SORT_ROUND} right`),
        perfect ? el('p', { class: 'end-best end-best-new' }, icon('check'), 'Perfect! This one gets a tick.') : null,
      ],
      stars,
      saving,
      onAgain: () => playSort(child, { year, unit, onExit }),
      onExit,
    });
  }

  function details() {
    return { set: set.id, year, unit, score: right };
  }
}

function capital(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "solid, liquid or gas"
function listText(words) {
  if (words.length < 2) return words.join('');
  return `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`;
}

export const playSort = guarded(playSortNow);
