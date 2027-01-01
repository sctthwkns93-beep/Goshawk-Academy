// The pictures a child has chosen for the picture frames (table child_artwork, patch 015).
// Each frame has a fixed id ('hall_1', 'dorm_2'). A frame with no saved picture shows its original.
// Pictures follow the child to every device. A copy is kept on the device (IndexedDB) so each one is
// only downloaded once; the database copy always wins.
import { supabase } from '../supabase.js';

const LONGEST = 1000; // pixels on the longest side: sharp when opened big on an iPad
const MAX_CHARS = 280000; // just under the database limit (about 210 KB)

const known = new Map(); // childId, then frame: { src, at }
const pictures = (childId) => { if (!known.has(childId)) known.set(childId, {}); return known.get(childId); };
export const artworkOf = (childId, frame) => pictures(childId)[frame]?.src || null;

// ---------- The copy on this device. Any fault here only means downloading again. ----------
function store(mode, work) {
  return new Promise((resolve) => {
    try {
      const open = indexedDB.open('goshawk-artwork', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('children');
      open.onerror = () => resolve(null);
      open.onsuccess = () => {
        const db = open.result;
        try {
          const t = db.transaction('children', mode);
          const ask = work(t.objectStore('children'));
          t.oncomplete = () => { resolve(ask?.result ?? null); db.close(); };
          t.onerror = t.onabort = () => { resolve(null); db.close(); };
        } catch { resolve(null); db.close(); }
      };
    } catch { resolve(null); }
  });
}
const keepCopy = (childId) => store('readwrite', (s) => s.put({ ...pictures(childId) }, childId));

// Reads a child's pictures: the device's copies first, then anything new or changed in the database.
// Returns false if the database could not be read (offline, or patch 015 not run): what is known still shows.
export async function loadArtwork(childId) {
  if (!known.has(childId)) {
    const copy = await store('readonly', (s) => s.get(childId));
    if (!known.has(childId)) known.set(childId, copy || {});
  }
  const before = { ...pictures(childId) };
  try {
    const { data: list, error } = await supabase.from('child_artwork').select('frame, updated_at').eq('child_id', childId);
    if (error || !list) return false;
    const wanted = list.filter((d) => before[d.frame]?.at !== d.updated_at).map((d) => d.frame);
    let fresh = [];
    if (wanted.length) {
      const got = await supabase.from('child_artwork').select('frame, picture, updated_at').eq('child_id', childId).in('frame', wanted);
      if (got.error || !got.data) return false;
      fresh = got.data;
    }
    const mine = pictures(childId);
    const same = (frame) => mine[frame] === before[frame]; // not changed by the child while this was loading
    for (const frame of Object.keys(before)) if (same(frame) && !list.some((d) => d.frame === frame)) delete mine[frame];
    for (const d of fresh) if (same(d.frame)) mine[d.frame] = { src: d.picture, at: d.updated_at };
    await keepCopy(childId);
    return true;
  } catch { return false; }
}

// Makes a small JPEG copy of a picture file. Drawing it afresh leaves behind everything hidden in the
// original, such as where and when a photo was taken. Throws if the file is not a picture it can read.
export async function shrinkPicture(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('Not a picture');
    for (let longest = LONGEST; longest >= 400; longest -= 200) {
      const scale = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = canvas.getContext('2d');
      g.fillStyle = '#ffffff'; // see-through drawings get white paper, not black
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.75, 0.65, 0.5]) {
        const src = canvas.toDataURL('image/jpeg', quality);
        if (src.startsWith('data:image/jpeg;base64,') && src.length < MAX_CHARS) return src;
      }
    }
    throw new Error('Picture too detailed');
  } finally { URL.revokeObjectURL(url); }
}

// Puts a picture (from shrinkPicture) in a frame, replacing any the child had there. Throws if not saved.
export async function saveArtwork(childId, frame, src) {
  const { data, error } = await supabase.from('child_artwork')
    .upsert({ child_id: childId, frame, picture: src }, { onConflict: 'child_id,frame' }).select('updated_at').single();
  if (error) throw error;
  pictures(childId)[frame] = { src, at: data.updated_at };
  await keepCopy(childId);
}

// Puts the original back: the child's picture is deleted for good. Throws if that could not be done.
export async function removeArtwork(childId, frame) {
  const { error } = await supabase.from('child_artwork').delete().eq('child_id', childId).eq('frame', frame);
  if (error) throw error;
  delete pictures(childId)[frame];
  await keepCopy(childId);
}

// After a fresh start, or when a child is deleted (js/data/family.js). The database clears its own copies.
export function forgetArtwork(childId) { known.delete(childId); return store('readwrite', (s) => s.delete(childId)); }

// Clears this device's copies for any child no longer in the family (or everyone, on signing out).
export function tidyArtwork(childIds) {
  for (const id of known.keys()) if (!childIds.includes(id)) known.delete(id);
  return store('readwrite', (s) => {
    const ask = s.getAllKeys();
    ask.onsuccess = () => ask.result.filter((id) => !childIds.includes(id)).forEach((id) => s.delete(id));
  });
}
