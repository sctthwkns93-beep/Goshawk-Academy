// Simple line icons drawn in code, so they take the colour of the text around them.
const PATHS = {
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M3 21v-1a6 6 0 0 1 12 0v1"/><path d="M16 4a4 4 0 0 1 0 8"/><path d="M21 21v-1a6 6 0 0 0-4-5.6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  book: '<path d="M3 5a2 2 0 0 1 2-2h6v18H5a2 2 0 0 1-2-2z"/><path d="M21 5a2 2 0 0 0-2-2h-6v18h6a2 2 0 0 0 2-2z"/>',
  workings: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M13 7v5M10.5 9.5h5M8 15.5h8M8 18h8"/>',
  maths: '<path d="M4 7h6M7 4v6M14 7h6M4 17l5 0M14 15l5 5M19 15l-5 5"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  backspace: '<path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l6 6M18 9l-6 6"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  speaker: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3.5-.5-5.5 1-8.5z"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 11.5L6 3h4l2 5 2-5h4l-2.5 8.5"/><path d="M12 13v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  crown: '<path d="M4 18h16M4 18L3 7l5 4 4-6 4 6 5-4-1 11"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  feather: '<path d="M20 4C11 4 6 10 5 19"/><path d="M20 4c0 7-4.5 11.5-12.5 12"/><path d="M13 9l-3 3M5 19l-2 2"/>',
  rocket: '<path d="M12 3c3 2 5 5.5 5 10l-2.5 3h-5L7 13c0-4.5 2-8 5-10z"/><circle cx="12" cy="10" r="1.8"/><path d="M9.5 16L8 21l4-2 4 2-1.5-5"/>',
};

export function icon(name) {
  const span = document.createElement('span');
  span.className = 'icon';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATHS[name] || ''}</svg>`;
  return span;
}

// Rank pictures (img/ui/rank-<id>.png, ids in RANKS, js/balance.js). made by Scott in Gemini to match
// the feather. A rank not listed here shows the feather instead.
const RANK_PICTURES = ['egg', 'hatchling', 'nestling', 'fledgling', 'mastery'];
export const hasRankPicture = (rankId) => RANK_PICTURES.includes(rankId);
export function rankPicture(rankId, className) {
  const img = featherPicture(className);
  if (hasRankPicture(rankId)) img.src = `img/ui/rank-${rankId}.png`;
  return img;
}

// The feather picture (img/ui/feather.png, Scott's own design, 19 Dec 2026): a round badge used for
// feathers on the Maths board and the lesson end screen. className sets the size (see css).
export function featherPicture(className = 'feather-pic') {
  const img = document.createElement('img');
  img.src = 'img/ui/feather.png';
  img.alt = '';
  img.className = className;
  img.setAttribute('aria-hidden', 'true');
  img.draggable = false;
  return img;
}
