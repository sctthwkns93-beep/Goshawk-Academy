// Pupils' work board: one certificate for each Maths area, earned when the child has mastered
// every topic in that area for their year (Year 3 uses Year 4 topics, Year 6 uses Year 5, as in
// Topic practice). Shown on paper in the workbook surface, and pinned on the board in Sumerset.
import { el, show, screen, message } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { TOPICS } from '../../content/maths/topics/index.js';
import { getAllTopicProgress } from '../../data/progress.js';
import { defaultYear, mastered } from './topics.js';

// The six areas, as on the Maths board. colour: the seal on the certificate.
export const CERT_AREAS = [
  { keys: ['number'], name: 'Number', colour: '#3f7fe0' },
  { keys: ['addsub'], name: 'Adding and taking away', colour: '#4cb86b' },
  { keys: ['muldiv'], name: 'Times and dividing', colour: '#e0523f' },
  { keys: ['fractions'], name: 'Fractions', colour: '#9a63d4' },
  { keys: ['measure'], name: 'Measurement', colour: '#f08a3a' },
  { keys: ['shape', 'data'], name: 'Shape and data', colour: '#2ec4b6' },
];

// Each area with how many of its topics are mastered, and whether the certificate is earned.
// Returns null if progress cannot be loaded (for example offline).
export async function certificateState(child) {
  let progress;
  try {
    progress = await getAllTopicProgress(child.id, 'maths');
  } catch {
    return null;
  }
  const year = defaultYear(child);
  return CERT_AREAS.map((a) => {
    const topics = TOPICS.filter((t) => t.year === year && a.keys.includes(t.area));
    const done = topics.filter((t) => mastered(progress.get(t.id))).length;
    return { ...a, year, total: topics.length, done, earned: topics.length > 0 && done === topics.length };
  });
}

export function showCertificates(child, { onBack }) {
  applyTheme(child.theme);
  const grid = el('div', { class: 'cert-grid' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));
  show(screen({ title: 'My certificates', onBack },
    el('p', { class: 'cert-intro centre-text' }, 'Master every topic in an area to earn its certificate.'),
    grid));

  certificateState(child).then((areas) => {
    if (!areas) {
      grid.replaceChildren(message('Could not load your certificates. Check the internet connection.'));
      return;
    }
    grid.replaceChildren(...areas.map((a) => (a.earned
      ? el('div', { class: 'cert cert-earned', style: `--seal: ${a.colour}` },
        el('span', { class: 'cert-seal' }, icon('star')),
        el('p', { class: 'cert-name' }, `${a.name} champion`),
        el('p', { class: 'cert-sub' }, `Year ${a.year}. All ${a.total} topics mastered!`))
      : el('div', { class: 'cert cert-todo', style: `--seal: ${a.colour}` },
        el('span', { class: 'cert-seal' }),
        el('p', { class: 'cert-name' }, a.name),
        el('p', { class: 'cert-sub' }, `${a.done} of ${a.total} topics mastered`)))));
  });
}
