// Subject home page. Placeholder until activities are built (Maths from Phase 5).
import { el, show, screen } from '../ui.js';
import { icon } from '../icons.js';

export function showSubject(subject, { onBack }) {
  show(screen({ title: subject.name, onBack },
    el('div', { class: `subject-banner subject-${subject.key}` }, icon(subject.icon)),
    el('div', { class: 'card centre-text' },
      el('p', { class: 'lead' }, `${subject.name} activities are on their way.`),
      el('button', { class: 'btn', onclick: onBack }, 'Back to Home')),
  ));
}
