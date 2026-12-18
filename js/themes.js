// The app's look. There used to be six themed worlds; since 18 Dec 2026 there is one fixed look,
// Ocean Reef (colours in css/themes.css). A child's own colour choice now only tints a few items
// in the school (see the Wardrobe), never the menu screens.
// applyTheme and themeKey are kept so the many screens that call them keep working unchanged:
// whatever key they pass, the result is always Ocean Reef.
import { DEFAULT_THEME } from './config.js';

export const THEMES = [{ key: DEFAULT_THEME, name: 'Ocean Reef' }];

// Always the one fixed look, whatever is passed in (old saved choices are ignored).
export function themeKey() {
  return DEFAULT_THEME;
}

// Set the fixed look on the page. Also updates the phone or tablet status bar colour.
export function applyTheme() {
  document.body.dataset.theme = DEFAULT_THEME;
  const colour = getComputedStyle(document.body).getPropertyValue('--theme-color').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && colour) meta.setAttribute('content', colour);
}
