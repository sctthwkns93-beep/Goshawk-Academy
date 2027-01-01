// Parent area: manage child profiles (including time limits, quiet hours and read aloud), sound,
// change PIN, sign out. Each child's progress and session history: js/screens/parent-child.js.
import { supabase } from '../supabase.js';
import { el, show, screen, message, confirmBox, busy, openPopup } from '../ui.js';
import { tidyArtwork } from '../data/artwork.js';
import { getChildren, addChild, updateChild, deleteChild, getSoundOn, setSoundOn, resetChild, changePassword } from '../data/family.js';
import { dropPending } from '../data/outbox.js';
import { setSoundEnabled } from '../engine/sounds.js';
import { showChangePin } from './pin.js';
import { showChildReport } from './parent-child.js';
import { jarCard } from './parent-jar.js';
import { YEAR_GROUPS, HIDDEN_YEAR_GROUPS, READ_ALOUD_YEARS } from '../config.js';

export async function showParentArea({ onExit }) {
  const list = el('div', { class: 'list' }, el('p', { class: 'muted' }, 'Loading'));
  const reopen = () => showParentArea({ onExit });
  const jar = el('div', { class: 'jar-slot' }); // the house points jar, once the children are known
  const soundNote = el('div');
  const sound = el('input', { type: 'checkbox', class: 'switch', id: 'sound-switch', disabled: 'true' });
  sound.addEventListener('change', async () => {
    const on = sound.checked;
    setSoundEnabled(on);
    soundNote.replaceChildren();
    try {
      await setSoundOn(on);
    } catch {
      sound.checked = !on;
      setSoundEnabled(!on);
      soundNote.replaceChildren(message('Could not save. Check the internet connection.'));
    }
  });

  show(screen({ title: 'Parent area', onBack: onExit },
    el('section', { class: 'card' },
      el('h2', {}, 'Children'),
      list,
      el('button', { class: 'btn btn-wide', onclick: () => showChildForm({ onDone: reopen }) }, '+ Add a child'),
    ),
    jar,
    el('section', { class: 'card' },
      el('h2', {}, 'Settings'),
      el('label', { class: 'switch-row', for: 'sound-switch' }, el('span', {}, 'Sound effects'), sound),
      soundNote,
      el('button', { class: 'btn btn-ghost btn-wide', onclick: () => showChangePin({ onDone: reopen, onBack: reopen }) }, 'Change PIN'),
      el('button', { class: 'btn btn-ghost btn-wide', onclick: () => showChangePassword({ onDone: reopen }) }, 'Change password'),
      el('button', { class: 'btn btn-ghost btn-wide', onclick: async () => {
        const ok = await confirmBox({ title: 'Sign out?', text: 'You will need the parent email and password to sign back in on this device.', confirmLabel: 'Sign out' });
        if (ok) { tidyArtwork([]); await supabase.auth.signOut(); }
      } }, 'Sign out of this device'),
    ),
    el('section', { class: 'card' },
      el('h2', {}, 'Art credits'),
      el('p', { class: 'muted' }, 'School world pixel art: Modern Interiors by LimeZu (limezu.itch.io).'),
    ),
  ));

  getSoundOn().then((on) => { sound.checked = on; sound.disabled = false; setSoundEnabled(on); }).catch(() => {});

  try {
    const children = await getChildren();
    if (children.length) jar.replaceWith(jarCard(children));
    list.replaceChildren(...(children.length ? children.map((child) => el('div', { class: 'list-row' },
      el('div', {},
        el('strong', {}, child.nickname),
        el('span', { class: 'muted' }, ` Year ${child.year_group}`)),
      el('div', { class: 'row-buttons' },
        el('button', { class: 'btn btn-small', onclick: () => showChildReport(child, { onBack: reopen }) }, 'Progress'),
        el('button', { class: 'btn btn-small btn-ghost', onclick: () => showChildForm({ child, onDone: reopen }) }, 'Edit')),
    )) : [el('p', { class: 'muted' }, 'No children added yet.')]));
  } catch (err) {
    list.replaceChildren(message(`Could not load profiles. ${err?.message || 'Check the internet connection.'}`));
  }
}

function showChildForm({ child = null, onDone }) {
  const editing = Boolean(child);
  let year = child?.year_group ?? 4;
  const msgArea = el('div');
  const nickname = el('input', { id: 'nickname', maxlength: 20, value: child?.nickname ?? '', autocomplete: 'off', autofocus: !editing });

  const yearButtons = el('div', { class: 'choice-row', role: 'radiogroup', 'aria-label': 'Year group' });
  const drawYears = () => yearButtons.replaceChildren(...YEAR_GROUPS.filter((y) => y === year || !HIDDEN_YEAR_GROUPS.includes(y)).map((y) => el('button', {
    type: 'button', role: 'radio', 'aria-checked': String(y === year),
    class: y === year ? 'choice choice-on' : 'choice', onclick: () => {
      // Moving to a read aloud year switches it on; the parent can still switch it off before saving.
      if (y !== year && READ_ALOUD_YEARS.includes(y)) readAloud.checked = true;
      year = y;
      drawYears();
    },
  }, `Year ${y}`)));
  drawYears();

  // Time and reading settings (when editing).
  const LIMITS = [0, 15, 20, 30, 45, 60, 90, 120];
  let limit = Number(child?.daily_limit_minutes) || 0;
  if (!LIMITS.includes(limit)) LIMITS.push(limit);
  const limitButtons = el('div', { class: 'choice-row', role: 'radiogroup', 'aria-label': 'Daily time limit' });
  const drawLimits = () => limitButtons.replaceChildren(...LIMITS.sort((a, b) => a - b).map((m) => el('button', {
    type: 'button', role: 'radio', 'aria-checked': String(m === limit),
    class: m === limit ? 'choice choice-on' : 'choice', onclick: () => { limit = m; drawLimits(); },
  }, m ? `${m} min` : 'No limit')));
  drawLimits();

  const hhmm = (t, fallback) => (t ? String(t).slice(0, 5) : fallback);
  const quietOn = el('input', { type: 'checkbox', class: 'switch', id: 'quiet-switch' });
  quietOn.checked = Boolean(child?.quiet_start && child?.quiet_end);
  const quietStart = el('input', { type: 'time', id: 'quiet-start', value: hhmm(child?.quiet_start, '19:30') });
  const quietEnd = el('input', { type: 'time', id: 'quiet-end', value: hhmm(child?.quiet_end, '07:00') });
  const quietTimes = el('div', { class: 'time-row' },
    el('label', { for: 'quiet-start' }, 'From', quietStart),
    el('label', { for: 'quiet-end' }, 'Until', quietEnd));
  const showQuiet = () => { quietTimes.hidden = !quietOn.checked; };
  quietOn.addEventListener('change', showQuiet);
  showQuiet();

  const readAloud = el('input', { type: 'checkbox', class: 'switch', id: 'read-switch' });
  readAloud.checked = Boolean(child?.auto_read_aloud);

  const plazaGames = el('input', { type: 'checkbox', class: 'switch', id: 'plaza-switch' });
  plazaGames.checked = child?.plaza_games_on !== false;

  const cave = el('input', { type: 'checkbox', class: 'switch', id: 'cave-switch' });
  cave.checked = child?.cave_on !== false;

  const timeSection = editing ? el('div', { class: 'form-section' },
    el('h2', {}, 'Time and reading'),
    el('label', {}, 'Daily time limit'),
    el('p', { class: 'hint' }, 'A round or game already started is always finished first.'),
    limitButtons,
    el('label', { class: 'switch-row', for: 'quiet-switch' }, el('span', {}, 'Quiet hours'), quietOn),
    el('p', { class: 'hint' }, 'The app rests at these times, for example after bedtime.'),
    quietTimes,
    el('label', { class: 'switch-row', for: 'read-switch' }, el('span', {}, 'Read questions aloud automatically'), readAloud),
    el('label', { class: 'switch-row', for: 'plaza-switch' }, el('span', {}, 'Fishing and arcade games'), plazaGames),
    el('p', { class: 'hint' }, 'The fishing game, the Hall Arcade (Flappy Bear, Corridor Dash, Lost Property and Treehouse Climb) and the race games in the subject rooms (Times tables racer, Letter Rain and Lab Rush). They count towards the daily time limit and quiet hours. Switch off to hide them. The practice games stay, without their leaderboards.'),
    el('label', { class: 'switch-row', for: 'cave-switch' }, el('span', {}, 'Time Machine (magic portal)'), cave),
    el('p', { class: 'hint' }, 'The history game beneath the hatch in the school hall, with friendly monsters to chase away and history questions to answer. Switch off to keep the hatch shut with a wooden lid.'),
  ) : null;

  const save = el('button', { class: 'btn btn-wide', type: 'submit' }, editing ? 'Save changes' : 'Add child');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    const name = nickname.value.trim();
    if (!name) return msgArea.append(message('Enter a nickname.'));
    const settings = { nickname: name, year_group: year };
    if (editing) {
      if (quietOn.checked && (!quietStart.value || !quietEnd.value || quietStart.value === quietEnd.value)) {
        return msgArea.append(message('Choose different start and end times for quiet hours.'));
      }
      settings.daily_limit_minutes = limit || null;
      settings.quiet_start = quietOn.checked ? quietStart.value : null;
      settings.quiet_end = quietOn.checked ? quietEnd.value : null;
      // Only sent when changed, so the form still works before database step 002 has been run.
      if (readAloud.checked !== Boolean(child.auto_read_aloud)) settings.auto_read_aloud = readAloud.checked;
      if (plazaGames.checked !== (child.plaza_games_on !== false)) settings.plaza_games_on = plazaGames.checked;
      if (cave.checked !== (child.cave_on !== false)) settings.cave_on = cave.checked;
    }
    await busy(save, async () => {
      try {
        if (editing) await updateChild(child.id, settings);
        else await addChild({ nickname: name, year_group: year, ...(READ_ALOUD_YEARS.includes(year) ? { auto_read_aloud: true } : {}) });
        onDone();
      } catch (err) {
        const text = String(err?.message || '');
        const missing = text.includes('auto_read_aloud');
        const missingYear = text.includes('year_group');
        const missingPlaza = text.includes('plaza_games_on');
        const missingCave = text.includes('cave_on');
        msgArea.append(message(missingYear
          ? 'Could not save Year 2. Database patch 011 needs running in Supabase first.'
          : missingCave
          ? 'Could not save the cave switch. Database patch 010 needs running in Supabase first.'
          : missing
          ? 'Could not save read aloud. The database step for Phase 9 (patch 002) needs running in Supabase first.'
          : missingPlaza
            ? 'Could not save the plaza games switch. The database step for the fishing game (patch 003) needs running in Supabase first.'
            : `Could not save. ${err?.message || 'Check the internet connection and try again.'}`));
      }
    });
  } },
    el('label', { for: 'nickname' }, 'Nickname'),
    el('p', { class: 'hint' }, 'A first name or nickname only. No surnames.'),
    nickname,
    el('label', {}, 'Year group'),
    yearButtons,
    timeSection,
    // Always in view when editing, as the page is long (Scott, 26 Dec 2026). Messages show just above it.
    el('div', { class: editing ? 'save-bar' : '' }, msgArea, save),
    editing ? el('button', { type: 'button', class: 'btn btn-danger-ghost btn-wide', onclick: async (e) => {
      // Three warnings before anything is wiped (Scott, 21 Dec 2026): what goes, that it is final,
      // then typing the child's name.
      const button = e.currentTarget; // read now: it is cleared once the event is over
      const name = child.nickname;
      const first = await confirmBox({
        title: `Reset ${name} to a fresh start?`,
        text: `This deletes EVERYTHING ${name} has done: lessons and topic levels, history, badges, all stars, Wardrobe items and their character, the dorm and pets, the collection album, fishing finds and race times. Next time they press Play they start again as a brand new pupil with 50 stars. Their name, year group and time settings are kept.`,
        confirmLabel: 'Continue', danger: true,
      });
      if (!first) return;
      const second = await confirmBox({
        title: 'This cannot be undone',
        text: `There is no way to bring back anything ${name} has done or earned. Are you completely sure?`,
        confirmLabel: "Yes, I'm sure", cancelLabel: 'Keep everything', danger: true,
      });
      if (!second) return;
      if (!(await typeNameToConfirm(name))) return;
      msgArea.replaceChildren();
      await busy(button, async () => {
        try {
          await resetChild(child.id);
          child.avatar = {};
          child.dorm = {};
          msgArea.append(message(`${name} has been reset to a fresh start.`, 'ok'));
        } catch (err) {
          const missing = /reset_child/.test(err?.message || '');
          msgArea.append(message(missing ? 'Could not reset: the database needs patch 008 first.' : `Could not reset. ${err?.message || 'Check the internet connection.'} Nothing was deleted.`));
        }
      });
    } }, 'Reset to a fresh start') : null,
    editing ? el('button', { type: 'button', class: 'btn btn-danger-ghost btn-wide', onclick: async () => {
      const ok = await confirmBox({
        title: `Delete ${child.nickname}?`,
        text: 'This removes their profile, progress, stars and Wardrobe items. It cannot be undone.',
        confirmLabel: 'Delete', danger: true,
      });
      if (!ok) return;
      try { await deleteChild(child.id); dropPending(child.id); onDone(); }
      catch { msgArea.append(message('Could not delete. Check the internet connection.')); }
    } }, 'Delete this profile') : null,
  );

  show(screen({ title: editing ? 'Edit child' : 'Add a child', onBack: onDone }, el('div', { class: 'centre' }, form)));
}

// Change the parent account password (needs the current one).
function showChangePassword({ onDone }) {
  const msgArea = el('div');
  const field = (id, label, auto) => [el('label', { for: id }, label),
    el('input', { id, type: 'password', autocomplete: auto, minlength: auto === 'new-password' ? 8 : null, required: true })];
  const [l1, current] = field('pw-current', 'Current password', 'current-password');
  const [l2, next] = field('pw-new', 'New password', 'new-password');
  const [l3, again] = field('pw-again', 'New password again', 'new-password');
  const save = el('button', { class: 'btn btn-wide', type: 'submit' }, 'Change password');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    if (next.value.length < 8) return msgArea.append(message('Use at least 8 characters for the new password.'));
    if (next.value !== again.value) return msgArea.append(message('The new passwords do not match.'));
    if (next.value === current.value) return msgArea.append(message('The new password must be different from the current one.'));
    await busy(save, async () => {
      try {
        const result = await changePassword(current.value, next.value);
        if (result === 'wrong') { msgArea.append(message('The current password is not right.')); return; }
        form.replaceChildren(message('Password changed. Use the new password next time you sign in, on every device.', 'ok'),
          el('button', { type: 'button', class: 'btn btn-wide', onclick: onDone }, 'Done'));
      } catch (err) {
        msgArea.append(message(`Could not change the password. ${err?.message || 'Check the internet connection.'}`));
      }
    });
  } },
    el('p', { class: 'hint' }, 'This is the password for the parent account (the email sign in used on every device). The PIN is separate.'),
    l1, current, l2, next, el('p', { class: 'hint' }, 'At least 8 characters.'), l3, again, msgArea, save);
  show(screen({ title: 'Change password', onBack: onDone }, el('div', { class: 'centre' }, form)));
}

// The last reset warning: the parent must type the child's name (any capitals) before Reset works.
function typeNameToConfirm(name) {
  return new Promise((resolve) => {
    let done = false;
    const close = (answer) => { if (done) return; done = true; forget(); overlay.remove(); resolve(answer); };
    const forget = openPopup(() => close(false));
    const matches = () => input.value.trim().toLowerCase() === name.trim().toLowerCase();
    const go = el('button', { class: 'btn btn-danger', disabled: true, onclick: () => { if (matches()) close(true); } }, 'Reset now');
    const input = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `Type ${name} to confirm`,
      oninput: () => { go.disabled = !matches(); },
      onkeydown: (ev) => { if (ev.key === 'Enter' && matches()) close(true); } });
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
      el('div', { class: 'dialog' },
        el('h2', {}, 'Last check'),
        el('p', {}, `Type ${name} below to reset everything.`),
        input,
        el('div', { class: 'row' },
          el('button', { class: 'btn btn-ghost', onclick: () => close(false) }, 'Cancel'),
          go)));
    document.body.append(overlay);
    input.focus();
  });
}
