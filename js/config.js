// App connection settings.
// These two values are designed to be public. Your data is protected by
// row-level security in the database, not by hiding these.
// To move to another Supabase project, change these two lines.
export const SUPABASE_URL = 'https://mkuwibwatwntvwdomrkh.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_J0mS6CdKwmiT-prVL3MQtQ_fgmYCEp2';

export const APP_NAME = 'Goshawk Academy';
export const YEAR_GROUPS = [2, 3, 4, 5, 6];
// Year groups whose lessons are still being built: a parent cannot choose them yet.
export const HIDDEN_YEAR_GROUPS = [];
// Year groups where questions are read aloud automatically from the start (Scott, 26 Dec 2026).
export const READ_ALOUD_YEARS = [2];
export const DEFAULT_THEME = 'ocean_reef';

// The year to use when a child's own year has no lessons yet: the nearest one that has. A tie goes
// to the older year, so a Year 3 child keeps getting Year 4 work, never Year 2 (26 Dec 2026).
export function nearestYear(years, own) {
  return years.reduce((best, y) => {
    const gap = Math.abs(y - own) - Math.abs(best - own);
    return gap < 0 || (gap === 0 && y > best) ? y : best;
  }, years[0]);
}
