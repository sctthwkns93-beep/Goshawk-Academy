// Small helpers shared by the Maths topic question makers.

export function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
export function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Numbers written the UK way, with commas: 12,345.
export function n(x) { return Number(x).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }

// Pick by level: band(level, easy, middle, hard) uses levels 1 to 3, 4 to 6, 7 to 10.
export function band(level, easy, middle, hard) {
  if (level <= 3.5) return easy;
  if (level <= 6.5) return middle;
  return hard;
}

// Make up to 4 different choices including the answer. wrong() returns a wrong option.
// valueOf (optional) gives each choice a value, so two choices that mean the same thing
// (like 2/4 and 4/8) are never both shown.
export function choices(answer, wrong, count = 4, valueOf = (x) => x) {
  const list = [String(answer)];
  const values = new Set([String(valueOf(String(answer)))]);
  let tries = 0;
  while (list.length < count && tries < 300) {
    const w = String(wrong());
    const v = String(valueOf(w));
    if (!w.includes('NaN') && !values.has(v)) { list.push(w); values.add(v); }
    tries += 1;
  }
  return shuffle(list);
}

// Value of a fraction or mixed number written as text ("3/4", "2 1/3", "5"), rounded for comparing.
export function fracValue(text) {
  const s = String(text).trim();
  let m = s.match(/^(\d+) (\d+)\/(\d+)$/);
  if (m) return (Number(m[1]) + Number(m[2]) / Number(m[3])).toFixed(6);
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return (Number(m[1]) / Number(m[2])).toFixed(6);
  return Number(s).toFixed(6);
}

export function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }

export function isPrime(x) {
  if (x < 2) return false;
  for (let i = 2; i * i <= x; i += 1) if (x % i === 0) return false;
  return true;
}

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function roman(x) {
  let out = '';
  let v = x;
  for (const [value, letters] of ROMAN) while (v >= value) { out += letters; v -= value; }
  return out;
}

// Value of the digit at a place (1, 10, 100...) in a number.
export function digitAt(x, place) { return Math.floor(x / place) % 10; }

// Fractions read aloud: 3/4 becomes "3 quarters", 1/2 becomes "1 half".
const DENOM = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
export function fracWords(a, b) {
  if (!DENOM[b]) return `${a} over ${b}`;
  const names = DENOM[b];
  return `${a} ${a === 1 ? names[0] : names[1]}`;
}

// Mixed number text: 7/3 becomes "2 1/3".
export function mixedText(num, den) {
  const whole = Math.floor(num / den);
  const rest = num % den;
  if (!rest) return String(whole);
  return whole ? `${whole} ${rest}/${den}` : `${rest}/${den}`;
}

// Read prompts with fractions aloud: every a/b becomes words.
export function sayFractions(text) {
  return text.replace(/(\d+)\/(\d+)/g, (m, a, b) => fracWords(Number(a), Number(b)));
}
