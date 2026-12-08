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
export function choices(answer, wrong, count = 4) {
  const set = new Set([String(answer)]);
  let tries = 0;
  while (set.size < count && tries < 200) {
    const w = String(wrong());
    if (w !== String(answer) && !w.includes('NaN')) set.add(w);
    tries += 1;
  }
  return shuffle([...set]);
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
