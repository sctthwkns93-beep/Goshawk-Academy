// Pupils' work board: one certificate for each Maths area, earned when the child has mastered
// every topic in that area for their year (Year 3 uses Year 4 topics, Year 6 uses Year 5, as in
// Topic practice). Shown on paper in the workbook surface, and pinned on the board in Sumerset.
// Once earned a certificate stays, even if mastery later drops: it is saved in badges_earned as
// 'cert.maths.y4.number' and so on. Resetting a child's progress in the parent area wipes them.
import { el, show, screen, message } from '../../ui.js';
import { supabase } from '../../supabase.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { TOPICS } from '../../content/maths/topics/index.js';
import { getAllTopicProgress } from '../../data/progress.js';
import { defaultYear, mastered } from './topics.js';

// The six areas, as on the Maths board. colour: the seal on the certificate.
export const CERT_AREAS = [
  { id: 'number', keys: ['number'], name: 'Number', colour: '#3f7fe0' },
  { id: 'addsub', keys: ['addsub'], name: 'Adding and taking away', colour: '#4cb86b' },
  { id: 'muldiv', keys: ['muldiv'], name: 'Times and dividing', colour: '#e0523f' },
  { id: 'fractions', keys: ['fractions'], name: 'Fractions', colour: '#9a63d4' },
  { id: 'measure', keys: ['measure'], name: 'Measurement', colour: '#f08a3a' },
  { id: 'shape_data', keys: ['shape', 'data'], name: 'Shape and data', colour: '#2ec4b6' },
];

const CERT_RE = /^cert\.maths\.y(\d)\.(.+)$/;

// Certificates already saved for a child: Map of area id to the highest year earned.
async function savedCertificates(childId) {
  const { data, error } = await supabase.from('badges_earned').select('badge_id').eq('child_id', childId).like('badge_id', 'cert.maths.%');
  if (error) throw error;
  const out = new Map();
  for (const { badge_id: id } of data) {
    const m = CERT_RE.exec(id);
    if (m) out.set(m[2], Math.max(out.get(m[2]) || 0, Number(m[1])));
  }
  return out;
}

// Each area with how many of its topics are mastered, and whether the certificate is earned
// (saved before, or every topic mastered now, which saves it). Returns null if progress
// cannot be loaded (for example offline).
export async function certificateState(child) {
  let progress;
  let saved = new Map();
  try {
    progress = await getAllTopicProgress(child.id, 'maths');
  } catch {
    return null;
  }
  try { saved = await savedCertificates(child.id); } catch { /* offline or blocked: go by mastery now */ }
  const year = defaultYear(child);
  const areas = CERT_AREAS.map((a) => {
    const topics = TOPICS.filter((t) => t.year === year && a.keys.includes(t.area));
    const done = topics.filter((t) => mastered(progress.get(t.id))).length;
    const now = topics.length > 0 && done === topics.length;
    const savedYear = saved.get(a.id) || 0;
    return { ...a, year, total: topics.length, done, newlyEarned: now && savedYear < year, earned: now || savedYear > 0, earnedYear: now ? Math.max(year, savedYear) : savedYear };
  });
  const fresh = areas.filter((a) => a.newlyEarned);
  if (fresh.length) {
    try {
      await supabase.from('badges_earned').upsert(
        fresh.map((a) => ({ child_id: child.id, badge_id: `cert.maths.y${a.year}.${a.id}` })),
        { onConflict: 'child_id,badge_id', ignoreDuplicates: true });
    } catch { /* saved next time */ }
  }
  return areas;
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
        el('p', { class: 'cert-sub' }, `Year ${a.earnedYear}. Every topic mastered!`))
      : el('div', { class: 'cert cert-todo', style: `--seal: ${a.colour}` },
        el('span', { class: 'cert-seal' }),
        el('p', { class: 'cert-name' }, a.name),
        el('p', { class: 'cert-sub' }, `${a.done} of ${a.total} topics mastered`)))));
  });
}
