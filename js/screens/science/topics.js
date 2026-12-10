// Science topic practice: topics grouped by curriculum unit, with ticks for mastered
// topics, a "Try next" marker and Mixed practice. Same layout as Maths topic practice.
import { el, show, screen, message } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { isMastered, clampLevel } from '../../engine/adaptive.js';
import { unitsFor, TOPICS, TOPIC_YEARS, TOPIC_START_LEVEL, TOPIC_EXPECTED_LEVEL, findTopic, topicQuestion } from '../../content/science/topics.js';
import { getAllTopicProgress } from '../../data/progress.js';

const ROUND = 10;
const SETTINGS = { startLevel: TOPIC_START_LEVEL, expectedLevels: { 3: TOPIC_EXPECTED_LEVEL, 4: TOPIC_EXPECTED_LEVEL, 5: TOPIC_EXPECTED_LEVEL, 6: TOPIC_EXPECTED_LEVEL } };

export function defaultYear(child) {
  if (TOPIC_YEARS.includes(child.year_group)) return child.year_group;
  return TOPIC_YEARS.reduce((best, y) => (Math.abs(y - child.year_group) < Math.abs(best - child.year_group) ? y : best), TOPIC_YEARS[0]);
}

const mastered = (row) => Boolean(row) && isMastered(row.recent, Number(row.level), TOPIC_EXPECTED_LEVEL);
const score = (row) => (row && row.attempts ? row.correct / row.attempts : 0);

export function showScienceTopics(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shownYear = year || defaultYear(child);
  const reopen = () => showScienceTopics(child, { onBack, year: shownYear });
  const body = el('div', { class: 'topics-body' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));

  show(screen({ title: 'Topic practice', onBack },
    TOPIC_YEARS.length > 1 ? el('div', { class: 'chip-row topics-years' }, ...TOPIC_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shownYear),
      onclick: () => showScienceTopics(child, { onBack, year: y }),
    }, `Year ${y}`))) : null,
    body));
  load();

  async function load() {
    let progress = new Map();
    let offline = false;
    try { progress = await getAllTopicProgress(child.id, 'science'); } catch { offline = true; }
    const topics = TOPICS.filter((t) => t.year === shownYear);
    const next = topics.find((t) => !mastered(progress.get(t.id)));
    const doneCount = topics.filter((t) => mastered(progress.get(t.id))).length;

    body.replaceChildren(...[
      offline ? message('Could not load your progress. You can still practise.') : null,
      el('div', { class: 'card topics-mixed' },
        el('div', {},
          el('h2', {}, 'Mixed practice'),
          el('p', { class: 'muted' }, `${doneCount} of ${topics.length} topics mastered. Mixed practice picks topics that need more work.`)),
        el('button', { class: 'btn btn-big', onclick: () => startMixed(topics, progress) }, icon('bolt'), el('span', {}, 'Go'))),
      ...unitsFor(shownYear).map((area) => {
        const list = topics.filter((t) => t.area === area.key);
        if (!list.length) return null;
        return el('div', { class: 'card' },
          el('h2', {}, area.name),
          el('div', { class: 'topic-list' }, ...list.map((t) => {
            const done = mastered(progress.get(t.id));
            return el('button', { class: `topic-row${done ? ' topic-done' : ''}`, onclick: () => startTopic(t) },
              el('span', { class: 'topic-mark' }, done ? icon('check') : null),
              el('span', { class: 'topic-name' }, t.name),
              t === next ? el('span', { class: 'topic-next' }, 'Try next') : null);
          })));
      }),
    ].filter(Boolean));
  }

  function startTopic(topic) {
    const seen = new Set();
    runActivity({
      child, subject: 'science', activity: 'science_practice', topicId: topic.id, topic: SETTINGS,
      mode: 'practice', count: ROUND,
      nextQuestion: ({ level }) => topicQuestion(topic, level, seen),
      onExit: reopen,
    });
  }

  // Topics that need work: started but not mastered first (weakest first), then new ones in order.
  function startMixed(topics, progress) {
    const notDone = topics.filter((t) => !mastered(progress.get(t.id)));
    const pool = notDone.length ? notDone : topics;
    const started = pool.filter((t) => progress.get(t.id)).sort((a, b) => score(progress.get(a.id)) - score(progress.get(b.id)));
    const fresh = pool.filter((t) => !progress.get(t.id));
    const chosen = [...started.slice(0, 4), ...fresh].slice(0, 5);
    const levels = Object.fromEntries(chosen.map((t) => [t.id, clampLevel(Number(progress.get(t.id)?.level ?? TOPIC_START_LEVEL))]));
    const seen = Object.fromEntries(chosen.map((t) => [t.id, new Set()]));
    runActivity({
      child, subject: 'science', activity: 'science_mixed_practice', topicId: null,
      mode: 'practice', count: ROUND, adaptive: false, saveLevels: levels,
      details: { topics: chosen.map((t) => t.id) },
      nextQuestion: ({ index }) => {
        const t = chosen[index % chosen.length];
        return topicQuestion(findTopic(t.id), levels[t.id], seen[t.id]);
      },
      onExit: reopen,
    });
  }
}
