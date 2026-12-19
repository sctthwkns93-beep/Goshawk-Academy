// Steady ids made from text, so the same reward always gets the same id and can never be paid
// twice (two devices, a retry, an offline result sent later). Moved here from js/data/daily.js.

// A steady number from text, so everyone gets the same picks for the same day.
export function hash(text, seed = 0) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

// The same id every time for the same text, in UUID form (the star table needs a UUID).
export function fixedId(text) {
  const hex = [0, 1, 2, 3].map((k) => hash(text, k * 7919).toString(16).padStart(8, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
