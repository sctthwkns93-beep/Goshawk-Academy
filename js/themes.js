// The six themed worlds. Colours and backgrounds live in css/themes.css.
import { DEFAULT_THEME } from './config.js';

export const THEMES = [
  { key: 'ocean_reef', name: 'Ocean Reef' },
  { key: 'ancient_forest', name: 'Ancient Forest' },
  { key: 'space_station', name: 'Space Station' },
  { key: 'dino_valley', name: 'Dino Valley' },
  { key: 'arctic_expedition', name: 'Arctic Expedition' },
  { key: 'castle_quest', name: 'Castle Quest' },
];

// Returns a valid theme key, falling back to the default.
export function themeKey(key) {
  return THEMES.some((t) => t.key === key) ? key : DEFAULT_THEME;
}

// Switch the whole app to a world. Also updates the phone or tablet status bar colour.
export function applyTheme(key) {
  document.body.dataset.theme = themeKey(key);
  const colour = getComputedStyle(document.body).getPropertyValue('--theme-color').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && colour) meta.setAttribute('content', colour);
}
