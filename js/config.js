// App connection settings.
// These two values are designed to be public. Your data is protected by
// row-level security in the database, not by hiding these.
// To move to another Supabase project, change these two lines.
export const SUPABASE_URL = 'https://mkuwibwatwntvwdomrkh.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_J0mS6CdKwmiT-prVL3MQtQ_fgmYCEp2';

export const APP_NAME = 'Goshawk Academy';
export const YEAR_GROUPS = [2, 3, 4, 5, 6];
// Year groups whose lessons are still being built: a parent cannot choose them yet.
export const HIDDEN_YEAR_GROUPS = [2];
// Year groups where questions are read aloud automatically from the start (Scott, 26 Dec 2026).
export const READ_ALOUD_YEARS = [2];
export const DEFAULT_THEME = 'ocean_reef';
