// The app's look. There used to be six themed worlds; since 18 Dec 2026 there is one fixed look,
// Ocean Reef (colours in css/themes.css). A child's own colour choice now only tints a few items
// in the school (see the Wardrobe), never the menu screens.
// applyTheme is kept so the many screens that call it keep working unchanged: whatever they pass,
// the result is always Ocean Reef.
import { DEFAULT_THEME } from './config.js';

// Set the fixed look on the page. The strip behind the clock is looked after by js/statusbar.js.
export function applyTheme() {
  document.body.dataset.theme = DEFAULT_THEME;
}
