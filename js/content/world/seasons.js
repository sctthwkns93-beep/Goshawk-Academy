// Special days for what the teachers and students say (Scott, 21 Dec 2026). UK dates.

// Easter Sunday for a year (the standard calendar sum).
export function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// The special time of year on a date, or null: 'christmas', 'newyear', 'easter', 'summer',
// 'halloween' or 'bonfire'. Failing that 'monday' or 'friday'.
export function seasonOf(date = new Date()) {
  const n = (date.getMonth() + 1) * 100 + date.getDate(); // 25 December is 1225
  if (n >= 1201 && n <= 1226) return 'christmas';
  if (n >= 1231 || n <= 104) return 'newyear';
  if (n >= 1024 && n <= 1031) return 'halloween';
  if (n >= 1101 && n <= 1106) return 'bonfire';
  if (n >= 722 && n <= 831) return 'summer';
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((today - easterSunday(date.getFullYear())) / 86400000);
  if (days >= -7 && days <= 1) return 'easter';
  return { 1: 'monday', 5: 'friday' }[date.getDay()] || null;
}

// How often a special line is used instead of an everyday one.
export const seasonChance = (season) => (season === 'monday' || season === 'friday' ? 0.2 : 0.35);
