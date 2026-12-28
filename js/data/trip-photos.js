// The best photo of every animal, kept for good (table trip_photos, patch 014) and shown in the journal.
// How many stars each has is kept with the rest of a child's finds (dig.snaps, js/data/dig-save.js); only the
// pictures are here. A picture waits on this device until the database has it, so nothing is lost if the
// connection drops or the patch has not been run yet.
import { supabase } from '../supabase.js';
import { localDay } from './progress.js';
import { DIG_STARS, changeDig, digOf, settleRelics } from './dig-save.js';

const key = (childId) => `goshawk.photos.${childId}`;
const readWaiting = (childId) => { try { return JSON.parse(localStorage.getItem(key(childId))) || {}; } catch { return {}; } };
const writeWaiting = (childId, all) => { try { if (Object.keys(all).length) localStorage.setItem(key(childId), JSON.stringify(all)); else localStorage.removeItem(key(childId)); } catch { /* still kept while the app is open */ } };

// Every picture known about while the app is open: childId, then 'amazon.toucan': { stars, src, day }.
const known = new Map();
function albumOf(childId) {
  if (!known.has(childId)) known.set(childId, { ...readWaiting(childId) });
  return known.get(childId);
}
const unsent = new Map(); // childId, then the names of the pictures still to be sent
const unsentOf = (childId) => { if (!unsent.has(childId)) unsent.set(childId, new Set(Object.keys(readWaiting(childId)))); return unsent.get(childId); };
const saveWaiting = (childId) => { const all = albumOf(childId); writeWaiting(childId, Object.fromEntries([...unsentOf(childId)].map((n) => [n, all[n]]))); };

export const photoOf = (childId, place, animal) => albumOf(childId)[`${place}.${animal}`] || null;
export const starsOf = (child, place, animal) => (digOf(child).snaps || {})[`${place}.${animal}`] || 0;

// The best photo of a place, for its box on the wall: the most stars, then the newest.
export function bestOf(childId, place) {
  const mine = Object.entries(albumOf(childId)).filter(([name]) => name.startsWith(`${place}.`)).map(([, p]) => p);
  return mine.sort((a, b) => b.stars - a.stars || String(b.day).localeCompare(String(a.day)))[0] || null;
}

// A photo has been taken. Kept if it is the first of that animal or beats the last one.
// Returns { fresh, better }: a new animal for the journal, or a better picture of one already there.
export function keepForGood(child, place, { kind, stars, src }) {
  const name = `${place}.${kind}`;
  const before = starsOf(child, place, kind);
  const have = photoOf(child.id, place, kind);
  if (before && have && stars <= have.stars) return { fresh: false, better: false };
  albumOf(child.id)[name] = { stars, src, day: localDay() };
  unsentOf(child.id).add(name);
  saveWaiting(child.id);
  const dig = digOf(child);
  changeDig(child, { snaps: { ...dig.snaps, [name]: Math.max(before, stars) }, ...(before ? {} : { owed: [...(dig.owed || []), `${name}.photo`] }) });
  return { fresh: !before, better: Boolean(before) && stars > before, paid: before ? null : settleRelics(child), stars: before ? 0 : DIG_STARS.photo };
}

// Sends the pictures waiting on this device. One at a time, and never over a better one from another device.
let sending = Promise.resolve();
export function sendPhotos(child) {
  sending = sending.then(async () => {
    const waiting = [...unsentOf(child.id)];
    if (!waiting.length) return;
    const { data, error } = await supabase.from('trip_photos').select('place, animal, stars').eq('child_id', child.id);
    if (error || !data) return; // offline, or patch 014 not run: they stay waiting
    for (const name of waiting) {
      const photo = albumOf(child.id)[name];
      const [place, animal] = name.split('.');
      const saved = data.find((d) => d.place === place && d.animal === animal);
      if (!saved || saved.stars < photo.stars) {
        const { error: unsaved } = await supabase.from('trip_photos').upsert(
          { child_id: child.id, place, animal, stars: photo.stars, picture: photo.src, taken_on: photo.day }, { onConflict: 'child_id,place,animal' });
        if (unsaved) return;
      }
      if (albumOf(child.id)[name] === photo) unsentOf(child.id).delete(name); // not replaced while it was being sent
      saveWaiting(child.id);
    }
  }).catch(() => { /* tried again next time */ });
  return sending;
}

// Reads the saved pictures. The better of the two copies wins. Returns false if they could not be read.
export async function loadPhotos(child) {
  try {
    const { data, error } = await supabase.from('trip_photos').select('place, animal, stars, picture, taken_on').eq('child_id', child.id);
    if (error || !data) return false;
    const all = albumOf(child.id);
    for (const d of data) {
      const name = `${d.place}.${d.animal}`;
      if (!all[name] || all[name].stars <= d.stars) all[name] = { stars: d.stars, src: d.picture, day: d.taken_on };
    }
    return true;
  } catch { return false; }
}

// After a fresh start (js/data/family.js).
export function forgetPhotos(childId) { known.delete(childId); unsent.delete(childId); writeWaiting(childId, {}); }
