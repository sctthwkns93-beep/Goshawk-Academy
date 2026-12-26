// Pupils' work board: one certificate for each Maths area, earned when every LESSON in that area
// is passed (Maths progression, 19 Dec 2026), for the year shown on the Maths board (year chip;
// default the child's own year, or the nearest year that has lessons). Shown on paper in the workbook surface, and pinned on the board in the Maths room.
// Once earned a certificate stays, even if mastery later drops: it is saved in badges_earned as
// 'cert.maths.y4.number' and so on. Resetting a child's progress in the parent area wipes them.
// Science (subject: 'science', the Science lab) works the same way with one certificate per
// unit of the child's topic year (five a year), saved as 'cert.science.y4.sound' and so on.
// English (the English library, subject: 'english') has five: Grammar, Punctuation, Vocabulary,
// Spelling and Reading, saved as 'cert.english.y4.spelling' and so on (see ENGLISH_CERT_AREAS).
// Each has its own medal, img/ui/cert-<subject>-<area id>.png (made by Scott in Gemini, 23 Dec 2026).
// Tapping an earned one opens the full certificate (openCertificate below).
import { el, show, screen, message, openPopup } from '../../ui.js';
import { supabase } from '../../supabase.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { getLessonProgress, yearSummary, subjectYearFor } from '../../data/lessons.js';
import { unitsFor } from '../../content/science/topics.js';

// The areas, as on the Maths board. colour: matches the medal (used on the room's work board). years: only those years
// have the area (Ratio and algebra is Year 6 only).
export const CERT_AREAS = [
  { id: 'number', keys: ['number'], name: 'Number', colour: '#3f7fe0' },
  { id: 'addsub', keys: ['addsub'], name: 'Adding and taking away', colour: '#4cb86b' },
  { id: 'muldiv', keys: ['muldiv'], name: 'Times and dividing', colour: '#e0523f' },
  { id: 'fractions', keys: ['fractions'], name: 'Fractions', colour: '#9a63d4' },
  { id: 'measure', keys: ['measure'], name: 'Measurement', colour: '#f08a3a' },
  { id: 'shape_data', keys: ['shape', 'data'], name: 'Shape and data', colour: '#2ec4b6' },
  { id: 'ratio', keys: ['ratio'], name: 'Ratio and algebra', colour: '#33427a', years: [6] },
];

// Seal colours for the Science units.
const SCIENCE_COLOURS = {
  living: '#4cb86b', animals: '#e0523f', states: '#3f7fe0', sound: '#9a63d4',
  electricity: '#4a5263', materials: '#f08a3a', space: '#4a5fc4', forces: '#2ec4b6',
  evolution: '#8a5a3c', light: '#3fb0d9', plants: '#6f9a2b', rocks: '#7a5c4a',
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
  // Counted from passed lessons in lessonCertificates() below.
  maths: { lessons: true, areas: (year) => CERT_AREAS.filter((a) => !a.years || a.years.includes(year)) },
  science: { lessons: true, areas: (year) => unitsFor(year).map((u) => ({ id: u.key, keys: [u.key], name: u.short, colour: SCIENCE_COLOURS[u.key] || '#3f7fe0' })) },
  english: { lessons: true, areas: ENGLISH_CERT_AREAS },
};

// Each area with how many of its lessons are passed, and whether the certificate is earned
// (saved before, or every lesson passed now, which saves it). All three subjects work this way.
export async function certificateState(child, subject = 'maths') {
  const set = SUBJECTS[subject] || SUBJECTS.maths;
  return lessonCertificates(child, subject, typeof set.areas === 'function' ? set.areas : () => set.areas);
}

// Each area's lessons passed for the year shown on that subject's board. A certificate saved for
// that year stays earned. Saved as 'cert.maths.y4.number' and so on the first time it is earned.
async function lessonCertificates(child, subject, certAreas) {
  const year = subjectYearFor(subject, child);
  const progress = await getLessonProgress(subject, child.id);
  const summary = yearSummary(subject, progress, year);
  let savedIds = new Map(); // badge id to the date it was earned
  let checked = false;
  try {
    const { data, error } = await supabase.from('badges_earned').select('badge_id, earned_at').eq('child_id', child.id).like('badge_id', `cert.${subject}.y${year}.%`);
    if (error) throw error;
    savedIds = new Map(data.map((r) => [r.badge_id, r.earned_at]));
    checked = true;
  } catch { /* offline: go by lessons now */ }
  const areas = certAreas(year).map((a) => {
    const s = summary.areas.find((x) => x.key === a.id) || { passed: 0, total: 0 };
    const now = s.total > 0 && s.passed === s.total;
    const badgeId = `cert.${subject}.y${year}.${a.id}`;
    const saved = savedIds.has(badgeId);
    // Earned just now: today. Offline the date is not known, so it is left off.
    const earnedAt = savedIds.get(badgeId) || (now && checked ? new Date().toISOString() : null);
    return {
      ...a, year, total: s.total, done: s.passed, unit: 'lessons passed', doneText: 'Every lesson passed!',
      newlyEarned: now && !saved, earned: now || saved, earnedYear: year, earnedAt,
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

const SUBJECT_NAMES = { maths: 'Maths', english: 'English', science: 'Science' };
const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// The medal for an area. If the picture is missing, a coloured circle with a star shows instead.
function medal(subject, area) {
  const box = el('span', { class: 'cert-medal', style: `--seal: ${area.colour}` });
  const img = el('img', { src: `img/ui/cert-${subject}-${area.id}.png`, alt: '', draggable: 'false' });
  img.addEventListener('error', () => box.replaceChildren(el('span', { class: 'cert-seal' }, icon('star'))));
  box.append(img);
  return box;
}

// The school stamp: the crest inside a ring with the school's name around it.
function schoolStamp() {
  const box = el('span', { class: 'certificate-stamp', 'aria-hidden': 'true' });
  box.innerHTML = `<svg viewBox="0 0 200 200">
    <defs>
      <path id="stamp-top" d="M 24 100 A 76 76 0 0 1 176 100"/>
      <path id="stamp-foot" d="M 13 100 A 87 87 0 0 0 187 100"/>
    </defs>
    <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="5"/>
    <circle cx="100" cy="100" r="67" fill="none" stroke="currentColor" stroke-width="2.5"/>
    <text><textPath href="#stamp-top" startOffset="50%">GOSHAWK</textPath></text>
    <text><textPath href="#stamp-foot" startOffset="50%">ACADEMY</textPath></text>
    <image href="img/brand/crest.png" x="52" y="46" width="96" height="108"/>
  </svg>`;
  return box;
}

// The full certificate. The blank paper is a picture (img/ui/certificate-portrait.png or
// -landscape.png, whichever way the device is held, see css/certificate.css); the words, the medal
// and the stamp are placed on top, so one design does for every area.
export function openCertificate(child, subject, area) {
  let gone = false;
  const close = () => { if (gone) return; gone = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const closeBtn = el('button', { class: 'btn certificate-close', onclick: close }, 'Close');
  const overlay = el('div', {
    class: 'overlay certificate-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${area.name} certificate`,
    onclick: (e) => { if (e.target === overlay) close(); },
  },
  el('div', { class: 'certificate' },
    el('p', { class: 'certificate-title' }, 'Certificate of Achievement'),
    medal(subject, area),
    el('div', { class: 'certificate-words' },
      el('p', { class: 'certificate-small' }, 'Awarded to'),
      el('p', { class: `certificate-name${child.nickname.length > 11 ? ' is-long' : ''}` }, child.nickname),
      el('p', { class: 'certificate-small' }, 'for passing every lesson in'),
      el('p', { class: `certificate-area${area.name.length > 16 ? ' is-long' : ''}` }, area.name),
      el('p', { class: 'certificate-small' }, `Year ${area.earnedYear} ${SUBJECT_NAMES[subject] || ''}`)),
    area.earnedAt ? el('p', { class: 'certificate-date' }, longDate.format(new Date(area.earnedAt))) : null,
    schoolStamp()),
  closeBtn);
  document.body.append(overlay);
  closeBtn.focus({ preventScroll: true });
}

export function showCertificates(child, { onBack, subject = 'maths' }) {
  applyTheme(child.theme);
  const grid = el('div', { class: 'cert-grid' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));
  const intro = el('p', { class: 'cert-intro centre-text' }, 'Pass every lesson in an area to earn its certificate.');
  show(screen({ title: 'My certificates', onBack }, intro, grid));

  certificateState(child, subject).then((areas) => {
    if (!areas) {
      grid.replaceChildren(message('Could not load your certificates. Check the internet connection.'));
      return;
    }
    if (areas.some((a) => a.earned)) intro.textContent = 'Tap a certificate you have earned to see it.';
    grid.replaceChildren(...areas.map((a) => (a.earned
      ? el('button', { type: 'button', class: 'cert cert-earned', onclick: () => openCertificate(child, subject, a) },
        medal(subject, a),
        el('span', { class: 'cert-name' }, `${a.name} champion`),
        el('span', { class: 'cert-sub' }, `Year ${a.earnedYear}. ${a.doneText || 'Every topic mastered!'}`))
      : el('div', { class: 'cert cert-todo' },
        medal(subject, a),
        el('p', { class: 'cert-name' }, a.name),
        el('p', { class: 'cert-sub' }, a.total ? `${a.done} of ${a.total} ${a.unit || 'topics mastered'}` : 'Could not check right now')))));
  });
}
