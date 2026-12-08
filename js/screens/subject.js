// Subject home page. Placeholder until activities are built (Maths from Phase 5).
import { el, show, screen } from '../ui.js';
import { icon } from '../icons.js';
import { runActivity } from '../engine/runner.js';
import { engineTestQuestion } from '../content/maths/engine-test.js';

export function showSubject(subject, { child, onBack }) {
  const reopen = () => showSubject(subject, { child, onBack });

  // TEMPORARY: lets the family try the question engine. Removed in Phase 5.
  const engineTest = subject.key === 'maths' && child ? el('div', { class: 'card' },
    el('h2', {}, 'Test the engine'),
    el('p', { class: 'muted' }, 'Simple adding questions to try the new question screens.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn', onclick: () => runActivity({
        child, subject: 'maths', activity: 'test_practice', topicId: 'maths.test.addition',
        mode: 'practice', count: 6, startLevel: 2, nextQuestion: engineTestQuestion, onExit: reopen,
      }) }, 'Practice'),
      el('button', { class: 'btn', onclick: () => runActivity({
        child, subject: 'maths', activity: 'test_quickfire', topicId: 'maths.test.addition',
        mode: 'quickfire', count: 6, secondsPerQuestion: 6, startLevel: 2, nextQuestion: engineTestQuestion, onExit: reopen,
      }) }, 'Quick-fire'))) : null;

  show(screen({ title: subject.name, onBack },
    el('div', { class: `subject-banner subject-${subject.key}` }, icon(subject.icon)),
    engineTest,
    el('div', { class: 'card centre-text' },
      el('p', { class: 'lead' }, `${subject.name} activities are on their way.`),
      el('button', { class: 'btn', onclick: onBack }, 'Back to Home')),
  ));
}
