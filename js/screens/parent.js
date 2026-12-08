// Parent area (Phase 1 version): manage child profiles, change PIN, sign out.
// Progress, session history, time limits and quiet hours arrive in Phase 9.
import { supabase } from '../supabase.js';
import { el, show, screen, message, confirmBox, busy } from '../ui.js';
import { getChildren, addChild, updateChild, deleteChild, getSoundOn, setSoundOn } from '../data/family.js';
import { setSoundEnabled } from '../engine/sounds.js';
import { showChangePin } from './pin.js';
import { YEAR_GROUPS } from '../config.js';

export async function showParentArea({ onExit }) {
  const list = el('div', { class: 'list' }, el('p', { class: 'muted' }, 'Loading'));
  const reopen = () => showParentArea({ onExit });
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
    el('section', { class: 'card' },
      el('h2', {}, 'Settings'),
      el('label', { class: 'switch-row', for: 'sound-switch' }, el('span', {}, 'Sound effects'), sound),
      soundNote,
      el('button', { class: 'btn btn-ghost btn-wide', onclick: () => showChangePin({ onDone: reopen, onBack: reopen }) }, 'Change PIN'),
      el('button', { class: 'btn btn-ghost btn-wide', onclick: async () => {
        const ok = await confirmBox({ title: 'Sign out?', text: 'You will need the parent email and password to sign back in on this device.', confirmLabel: 'Sign out' });
        if (ok) await supabase.auth.signOut();
      } }, 'Sign out of this device'),
    ),
  ));

  getSoundOn().then((on) => { sound.checked = on; sound.disabled = false; setSoundEnabled(on); }).catch(() => {});

  try {
    const children = await getChildren();
    list.replaceChildren(...(children.length ? children.map((child) => el('div', { class: 'list-row' },
      el('div', {},
        el('strong', {}, child.nickname),
        el('span', { class: 'muted' }, ` Year ${child.year_group}`)),
      el('button', { class: 'btn btn-small btn-ghost', onclick: () => showChildForm({ child, onDone: reopen }) }, 'Edit'),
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
  const drawYears = () => yearButtons.replaceChildren(...YEAR_GROUPS.map((y) => el('button', {
    type: 'button', role: 'radio', 'aria-checked': String(y === year),
    class: y === year ? 'choice choice-on' : 'choice', onclick: () => { year = y; drawYears(); },
  }, `Year ${y}`)));
  drawYears();

  const save = el('button', { class: 'btn btn-wide', type: 'submit' }, editing ? 'Save changes' : 'Add child');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    const name = nickname.value.trim();
    if (!name) return msgArea.append(message('Enter a nickname.'));
    await busy(save, async () => {
      try {
        if (editing) await updateChild(child.id, { nickname: name, year_group: year });
        else await addChild({ nickname: name, year_group: year });
        onDone();
      } catch (err) {
        msgArea.append(message(`Could not save. ${err?.message || 'Check the internet connection and try again.'}`));
      }
    });
  } },
    el('label', { for: 'nickname' }, 'Nickname'),
    el('p', { class: 'hint' }, 'A first name or nickname only. No surnames.'),
    nickname,
    el('label', {}, 'Year group'),
    yearButtons,
    msgArea,
    save,
    editing ? el('button', { type: 'button', class: 'btn btn-danger-ghost btn-wide', onclick: async () => {
      const ok = await confirmBox({
        title: `Delete ${child.nickname}?`,
        text: 'This removes their profile, progress, stars and goshawk items. It cannot be undone.',
        confirmLabel: 'Delete', danger: true,
      });
      if (!ok) return;
      try { await deleteChild(child.id); onDone(); }
      catch { msgArea.append(message('Could not delete. Check the internet connection.')); }
    } }, 'Delete this profile') : null,
  );

  show(screen({ title: editing ? 'Edit child' : 'Add a child', onBack: onDone }, el('div', { class: 'centre' }, form)));
}
