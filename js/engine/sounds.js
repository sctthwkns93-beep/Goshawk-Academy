// Sound effects made in code (no audio files). Can be swapped for recorded sounds later.
// iPads only allow sound after the child has tapped something, so the audio starts on first use.

let ctx = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = Boolean(on);
}

function audio() {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(a, freq, start, length, { type = 'sine', volume = 0.18, slideTo = null } = {}) {
  const osc = a.createOscillator();
  const gain = a.createGain();
  const t = a.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

// Right answer: a bright two-note chime.
export function playCorrect() {
  const a = audio();
  if (!a) return;
  note(a, 1046.5, 0, 0.25);
  note(a, 1318.5, 0.1, 0.35);
}

// Wrong answer: a soft, low "boop".
export function playWrong() {
  const a = audio();
  if (!a) return;
  note(a, 260, 0, 0.3, { type: 'triangle', volume: 0.14, slideTo: 200 });
}

// End of an activity: a short rising tune.
export function playFinish() {
  const a = audio();
  if (!a) return;
  [523.3, 659.3, 784, 1046.5].forEach((f, i) => note(a, f, i * 0.12, 0.3));
}
