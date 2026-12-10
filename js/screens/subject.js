// Subject home page. Each subject has its own page; the placeholder is for any subject added later.
import { el, show, screen } from '../ui.js';
import { icon } from '../icons.js';
import { showMathsHome } from './maths/home.js';
import { showEnglishHome } from './english/home.js';
import { showScienceHome } from './science/home.js';

export function showSubject(subject, { child, onBack }) {
  if (subject.key === 'maths' && child) { showMathsHome(child, { onBack }); return; }
  if (subject.key === 'english' && child) { showEnglishHome(child, { onBack }); return; }
  if (subject.key === 'science' && child) { showScienceHome(child, { onBack }); return; }

  show(screen({ title: subject.name, onBack },
    el('div', { class: `subject-banner subject-${subject.key}` }, icon(subject.icon)),
    el('div', { class: 'card centre-text' },
      el('p', { class: 'lead' }, `${subject.name} activities are on their way.`),
      el('button', { class: 'btn', onclick: onBack }, 'Back to Home')),
  ));
}
