// Everything the app reads or writes about the family, children and PIN.
import { supabase } from '../supabase.js';
import { lessonCacheKeys } from './lessons.js';
import { forgetMissed } from './missed.js';

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// ----- Family settings -----
export async function getSoundOn() {
  const rows = check(await supabase.from('families').select('sound_on').limit(1));
  return rows[0] ? rows[0].sound_on !== false : true;
}

export async function setSoundOn(on) {
  const rows = check(await supabase.from('families').select('id').limit(1));
  if (!rows[0]) throw new Error('No family found');
  check(await supabase.from('families').update({ sound_on: on, updated_at: new Date().toISOString() }).eq('id', rows[0].id));
}

// ----- Children -----
export async function getChildren() {
  return check(await supabase
    .from('child_profiles')
    .select('*')
    .order('sort_order')
    .order('created_at'));
}

export async function addChild({ nickname, year_group }) {
  const familyId = check(await supabase.rpc('my_family_id'));
  const existing = await getChildren();
  return check(await supabase
    .from('child_profiles')
    .insert({ family_id: familyId, nickname: nickname.trim(), year_group, sort_order: existing.length })
    .select()
    .single());
}

export async function updateChild(id, changes) {
  if (changes.nickname) changes.nickname = changes.nickname.trim();
  return check(await supabase.from('child_profiles').update(changes).eq('id', id).select().single());
}

export async function deleteChild(id) {
  check(await supabase.from('child_profiles').delete().eq('id', id));
}

// ----- PIN -----
export async function hasPin() {
  return check(await supabase.rpc('has_pin'));
}

// Returns true if saved, false if the old PIN was wrong.
export async function setPin(newPin, oldPin = null) {
  return check(await supabase.rpc('set_pin', { p_new_pin: newPin, p_old_pin: oldPin }));
}

// Returns 'ok', 'wrong', 'locked' or 'no_pin'.
export async function verifyPin(pin) {
  return check(await supabase.rpc('verify_pin', { p_pin: pin }));
}

// Forgotten PIN: confirm the account password, then set a new PIN.
export async function resetPinWithPassword(password, newPin) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.auth.signInWithPassword({ email: user.email, password });
  if (error) return false;
  check(await supabase.rpc('reset_pin', { p_new_pin: newPin }));
  return true;
}

// ----- Reset a child's progress -----
// Clears topic levels, session history, learning days and badges. Keeps stars, bought items,
// the child's character, settings and today's time-limit count. Cannot be undone.
export async function resetChildProgress(childId) {
  for (const table of ['badges_earned', 'activity_days', 'topic_progress']) {
    check(await supabase.from(table).delete().eq('child_id', childId));
  }
  // Fishing rounds stay: the collection album works out its fish page from them (Scott, 21 Dec 2026).
  check(await supabase.from('sessions').delete().eq('child_id', childId).neq('activity', 'game_fishing'));
  forgetMissed(childId);
  // Results still waiting on this device to be sent would bring old progress back: drop them.
  try {
    const box = JSON.parse(localStorage.getItem('goshawk.outbox') || '[]');
    localStorage.setItem('goshawk.outbox', JSON.stringify(box.filter((p) => p.childId !== childId || p.activity === 'game_fishing')));
    localStorage.removeItem(`goshawk.week.${childId}`);
    lessonCacheKeys(childId).forEach((k) => localStorage.removeItem(k)); // device copies of passed lessons
  } catch { /* nothing stored */ }
}

// ----- Parent password -----
// Checks the current password first. Returns 'ok', 'wrong' (current password not right),
// or throws with Supabase's message (for example a password that is too short).
export async function changePassword(current, next) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (signInError) return 'wrong';
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) throw error;
  return 'ok';
}
