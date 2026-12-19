// Pupils' work board: one certificate for each Maths area, earned when every LESSON in that area
// is passed (Maths progression, 19 Dec 2026), for the year shown on the Maths board (year chip;
// default the child's own year, Year 3 uses Year 4 and Year 6 uses Year 5). Shown on paper in the workbook surface, and pinned on the board in Sumerset.
// Once earned a certificate stays, even if mastery later drops: it is saved in badges_earned as
// 'cert.maths.y4.number' and so on. Resetting a child's progress in the parent area wipes them.
// Science (subject: 'science', the Fossil Falls lab) works the same way with one certificate per
// unit of the child's topic year (five a year), saved as 'cert.science.y4.sound' and so on.
// English (the English library, subject: 'english') has five: Grammar, Punctuation, Vocabulary,
// Spelling and Reading, saved as 'cert.english.y4.spelling' and so on (see ENGLISH_CERT_AREAS).
import { el, show, screen, message } from '../../ui.js';
import { supabase } from '../../supabase.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { getAllTopicProgress } from '../../data/progress.js';
import { getLessonProgress, yearSummary, subjectYearFor } from '../../data/lessons.js';
import { TOPICS as SCIENCE_TOPICS, unitsFor } from '../../content/science/topics.js';
import { defaultYear as scienceYear, mastered as scienceMastered } from '../science/topics.js';

// The six areas, as on the Maths board. colour: the seal on the certificate.
export const CERT_AREAS = [
  { id: 'number', keys: ['number'], name: 'Number', colour: '#3f7fe0' },
  { id: 'addsub', keys: ['addsub'], name: 'Adding and taking away', colour: '#4cb86b' },
  { id: 'muldiv', keys: ['muldiv'], name: 'Times and dividing', colour: '#e0523f' },
  { id: 'fractions', keys: ['fractions'], name: 'Fractions', colour: '#9a63d4' },
  { id: 'measure', keys: ['measure'], name: 'Measurement', colour: '#f08a3a' },
  { id: 'shape_data', keys: ['shape', 'data'], name: 'Shape and data', colour: '#2ec4b6' },
];

// Seal colours for the Science units.
const SCIENCE_COLOURS = {
  living: '#4cb86b', animals: '#e0523f', states: '#3f7fe0', sound: '#9a63d4',
  electricity: '#e0a93a', materials: '#f08a3a', space: '#4a5fc4', forces: '#2ec4b6',
};

// English: five areas, earned when every lesson in the area is passed for the year chosen on the
// English board (English progression, 19 Dec 2026).
export const ENGLISH_CERT_AREAS = [
  { id: 'grammar', name: 'Grammar', colour: '#3f7fe0' },
  { id: 'punctuation', name: 'Punctuation', colour: '#e0523f' },
  { id: 'vocabulary', name: 'Vocabulary', colour: '#4cb86b' },
  { id: 'spelling', name: 'Spelling', colour: '#9a63d4' },
  { id: 'reading', name: 'Reading', colour: '#f08a3a' },
];

// What each subject's certificates are made from. areas(year): the certificates for that year.
const SUBJECTS = {
  // Maths: counted from passed lessons in mathsCertificates() below, not from topic mastery.
  maths: { lessons: true, areas: CERT_AREAS },
  science: {
    topics: SCIENCE_TOPICS, mastered: scienceMastered, defaultYear: scienceYear,
    areas: (year) => unitsFor(year).map((u) => ({ id: u.key, keys: [u.key], name: u.short, colour: SCIENCE_COLOURS[u.key] || '#3f7fe0' })),
  },
  english: { lessons: true, areas: ENGLISH_CERT_AREAS },
};

// Certificates already saved for a child: Map of area id to the highest year earned.
async function savedCertificates(childId, subject) {
  const { data, error } = await supabase.from('badges_earned').select('badge_id').eq('child_id', childId).like('badge_id', `cert.${subject}.%`);
  if (error) throw error;
  const out = new Map();
  const re = new RegExp(`^cert\\.${subject}\\.y(\\d)\\.(.+)$`);
  for (const { badge_id: id } of data) {
    const m = re.exec(id);
    if (m) out.set(m[2], Math.max(out.get(m[2]) || 0, Number(m[1])));
  }
  return out;
}

// Each area with how many of its topics are mastered, and whether the certificate is earned
// (saved before, or every topic mastered now, which saves it). Returns null if progress
// cannot be loaded (for example offline).
export async function certificateState(child, subject = 'maths') {
  const set = SUBJECTS[subject] || SUBJECTS.maths;
  if (set.lessons) return lessonCertificates(child, subject, set.areas);
  let progress;
  let saved = new Map();
  try {
    progress = await getAllTopicProgress(child.id, subject);
  } catch {
    return null;
  }
  try { saved = await savedCertificates(child.id, subject); } catch { /* offline or blocked: go by mastery now */ }
  const year = set.defaultYear(child);
  const areas = [];
  for (const a of set.areas(year)) {
    let done;
    let total;
    if (a.count) {
      // Spelling and Reading: their own counting. If it cannot load, the saved certificate still shows.
      try { ({ done, total } = await a.count(child, progress)); } catch { done = 0; total = 0; }
    } else {
      const topics = set.topics.filter((t) => t.year === year && a.keys.includes(t.unit || t.area));
      done = topics.filter((t) => set.mastered(progress.get(t.id))).length;
      total = topics.length;
    }
    const now = total > 0 && done === total;
    const savedYear = saved.get(a.id) || 0;
    const { count, ...rest } = a;
    areas.push({ ...rest, year, total, done, newlyEarned: now && savedYear < year, earned: now || savedYear > 0, earnedYear: now ? Math.max(year, savedYear) : savedYear });
  }
  const fresh = areas.filter((a) => a.newlyEarned);
  if (fresh.length) {
    try {
      await supabase.from('badges_earned').upsert(
        fresh.map((a) => ({ child_id: child.id, badge_id: `cert.${subject}.y${a.year}.${a.id}` })),
        { onConflict: 'child_id,badge_id', ignoreDuplicates: true });
    } catch { /* saved next time */ }
  }
  return areas;
}

// Maths and English: each area's lessons passed for the year shown on that subject's board. A certificate saved for
// that year stays earned. Saved as 'cert.maths.y4.number' and so on the first time it is earned.
async function lessonCertificates(child, subject, certAreas) {
  const year = subjectYearFor(subject, child);
  const progress = await getLessonProgress(subject, child.id);
  const summary = yearSummary(subject, progress, year);
  let savedIds = new Set();
  try {
    const { data, error } = await supabase.from('badges_earned').select('badge_id').eq('child_id', child.id).like('badge_id', `cert.${subject}.y${year}.%`);
    if (error) throw error;
    savedIds = new Set(data.map((r) => r.badge_id));
  } catch { /* offline: go by lessons now */ }
  const areas = certAreas.map((a) => {
    const s = summary.areas.find((x) => x.key === a.id) || { passed: 0, total: 0 };
    const now = s.total > 0 && s.passed === s.total;
    const saved = savedIds.has(`cert.${subject}.y${year}.${a.id}`);
    return {
      ...a, year, total: s.total, done: s.passed, unit: 'lessons passed', doneText: 'Every lesson passed!',
      newlyEarned: now && !saved, earned: now || saved, earnedYear: year,
    };
  });
  const fresh = areas.filter((a) => a.newlyEarned);
  if (fresh.length && !progress.offline) {
    try {
      await supabase.from('badges_earned').upsert(
        fresh.map((a) => ({ child_id: child.id, badge_id: `cert.${subject}.y${year}.${a.id}` })),
        { onConflict: 'child_id,badge_id', ignoreDuplicates: true });
    } catch { /* saved next time */ }
  }
  return areas;
}

export function showCertificates(child, { onBack, subject = 'maths' }) {
  applyTheme(child.theme);
  const grid = el('div', { class: 'cert-grid' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));
  show(screen({ title: 'My certificates', onBack },
    el('p', { class: 'cert-intro centre-text' }, subject === 'english' || subject === 'maths' ? 'Pass every lesson in an area to earn its certificate.' : 'Master every topic in an area to earn its certificate.'),
    grid));

  certificateState(child, subject).then((areas) => {
    if (!areas) {
      grid.replaceChildren(message('Could not load your certificates. Check the internet connection.'));
      return;
    }
    grid.replaceChildren(...areas.map((a) => (a.earned
      ? el('div', { class: 'cert cert-earned', style: `--seal: ${a.colour}` },
        el('span', { class: 'cert-seal' }, icon('star')),
        el('p', { class: 'cert-name' }, `${a.name} champion`),
        el('p', { class: 'cert-sub' }, `Year ${a.earnedYear}. ${a.doneText || 'Every topic mastered!'}`))
      : el('div', { class: 'cert cert-todo', style: `--seal: ${a.colour}` },
        el('span', { class: 'cert-seal' }),
        el('p', { class: 'cert-name' }, a.name),
        el('p', { class: 'cert-sub' }, a.total ? `${a.done} of ${a.total} ${a.unit || 'topics mastered'}` : 'Could not check right now')))));
  });
}
