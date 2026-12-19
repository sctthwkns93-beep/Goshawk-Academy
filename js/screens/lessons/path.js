// The chalk path for one area: its lessons in order, one at a time. A passed lesson shows a tick
// and its best score and can be played again, the next lesson glows ("Try next"), later lessons
// are locked until it is passed (agreed with Scott 19 Dec 2026). Rules: js/data/lessons.js.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { yearSummary } from '../../data/lessons.js';
import { LESSON } from '../../balance.js';

// open(topicId) starts a lesson and returns to the board afterwards (set by the board).
export function showAreaPath(subject, child, { year, area, progress, onBack, open }) {
  applyTheme(child.theme);
  const summary = yearSummary(subject, progress, year);
  const a = summary.areas.find((x) => x.key === area);
  if (!a) { onBack(); return; }
  show(screen({ title: a.name, onBack },
    el('div', { class: 'card pm-path' },
      el('div', { class: 'topic-list' }, ...a.lessons.map((l) => {
        const locked = l.state === 'locked';
        const mark = l.passed ? icon('check') : locked ? icon('lock') : null;
        return el('button', {
          class: `topic-row${l.passed ? ' topic-done' : ''}${locked ? ' is-locked' : ''}${l.state === 'next' ? ' is-next' : ''}`,
          disabled: locked,
          onclick: () => open(l.topicId),
        },
          el('span', { class: 'topic-mark' }, mark),
          el('span', { class: 'topic-name' }, l.topic.name),
          l.passed && l.best > 0 ? el('span', { class: 'pm-best' }, `${l.best}/${LESSON.questions}`) : null,
          l.state === 'next' ? el('span', { class: 'topic-next' }, l.best > 0 ? 'Have another go' : 'Try next') : null);
      })))));
}
