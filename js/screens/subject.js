// Subject home page. Maths has its own page; English and Science are placeholders until Phases 10 and 11.
import { el, show, screen } from '../ui.js';
import { icon } from '../icons.js';
import { showMathsHome } from './maths/home.js';

export function showSubject(subject, { child, onBack }) {
  if (subject.key === 'maths' && child) { showMathsHome(child, { onBack }); return; }

  show(screen({ title: subject.name, onBack },
    el('div', { class: `subject-banner subject-${subject.key}` }, icon(subject.icon)),
    el('div', { class: 'card centre-text' },
      el('p', { class: 'lead' }, `${subject.name} activities are on their way.`),
      el('button', { class: 'btn', onclick: onBack }, 'Back to Home')),
  ));
}
