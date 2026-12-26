// Sound effects made in code (no audio files). Can be swapped for recorded sounds later.
// iPads only allow sound after the child has tapped something, so the audio starts on first use.

let ctx = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = Boolean(on);
}

// Whether the family's sound setting is on (the intro tour checks this before playing audio files).
export function soundIsOn() {
  return enabled;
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

// Let sound start: call straight from a tap when the sounds themselves come a moment later.
export function wakeSound() {
  audio();
}

// Holds every sound made here while the tour asks "Skip?", then carries on.
export function pauseSounds() { if (ctx) ctx.suspend(); }
export function resumeSounds() { if (ctx && enabled) ctx.resume(); }

// ---------- Opening animation ----------
// They follow the family sound setting only.

// Rushing air: soft noise that swells, sweeps from low to high and back, and fades.
export function playWhoosh({ length = 1.3, volume = 0.1 } = {}) {
  const a = audio();
  if (!a) return;
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  const gain = a.createGain();
  const t = a.currentTime;
  filter.frequency.setValueAtTime(220, t);
  filter.frequency.exponentialRampToValueAtTime(1500, t + length * 0.6);
  filter.frequency.exponentialRampToValueAtTime(400, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + length * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
}

// The head teacher's welcome (a recording). Fetched with the fly-through pictures, then played
// through the same audio as the other sounds, so the Play tap has already unlocked it on iPads.
const WELCOME = 'audio/intro/welcome-daniel-2.mp3';
let welcomeData = null;

export function loadWelcome() {
  welcomeData = welcomeData || fetch(WELCOME)
    .then((r) => { if (!r.ok) throw new Error('No welcome recording'); return r.arrayBuffer(); })
    .catch(() => { welcomeData = null; return null; });
  return welcomeData;
}

// Returns a function that stops it. Stays silent if sound is off or the file cannot load.
export function playWelcome() {
  let stopped = false;
  let src = null;
  const a = audio();
  if (a) {
    const asked = Date.now();
    loadWelcome()
      // decodeAudioData empties what it is given, so it gets a copy.
      .then((data) => data && new Promise((ok, no) => { a.decodeAudioData(data.slice(0), ok, no); }))
      .then((buffer) => {
        // Too late is worse than not at all.
        if (!buffer || stopped || Date.now() - asked > 3000) return;
        src = a.createBufferSource();
        src.buffer = buffer;
        src.connect(a.destination);
        src.start();
      })
      .catch(() => {});
  }
  return () => {
    stopped = true;
    if (src) { try { src.stop(); } catch { /* already finished */ } }
  };
}

// The front doors: a soft slide, then a warm three note chime.
export function playDoors() {
  const a = audio();
  if (!a) return;
  noise(a, 0, 0.5, { volume: 0.025, freq: 900, q: 0.8 });
  [659.3, 784, 1046.5].forEach((f, i) => note(a, f, 0.15 + i * 0.16, 0.7, { volume: 0.08 }));
}

// ---------- School world sounds ----------
// Gentle room sounds in the walkable school. They follow the family sound setting above and
// also have their own mute button in the world (kept on this device only).
const WORLD_KEY = 'goshawk.worldSounds';
let worldOn = true;
try { worldOn = localStorage.getItem(WORLD_KEY) !== 'off'; } catch { /* storage blocked: stay on */ }

export function worldSoundsOn() {
  return worldOn;
}

export function setWorldSounds(on) {
  worldOn = Boolean(on);
  try { localStorage.setItem(WORLD_KEY, worldOn ? 'on' : 'off'); } catch { /* ignore */ }
}

function worldAudio() {
  return worldOn ? audio() : null;
}

// A short burst of soft noise, shaped by a filter (chalk and clicks).
function noise(a, start, length, { volume = 0.06, freq = 3000, q = 1, type = 'bandpass' } = {}) {
  const frames = Math.max(1, Math.floor(a.sampleRate * length));
  const buffer = a.createBuffer(1, frames, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = a.createGain();
  const t = a.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
  src.stop(t + length + 0.02);
}

// The class clock: a very quiet tick.
export function playTick() {
  const a = worldAudio();
  if (!a) return;
  noise(a, 0, 0.03, { volume: 0.05, freq: 2400, q: 6 });
}

// Chalk on the board: two short scratchy strokes (when the Maths board opens).
export function playChalk() {
  const a = worldAudio();
  if (!a) return;
  noise(a, 0, 0.12, { volume: 0.05, freq: 5200, q: 3 });
  noise(a, 0.16, 0.09, { volume: 0.04, freq: 6000, q: 3 });
}

// The owl teacher: a soft "hoo hoo".
export function playHoot() {
  const a = worldAudio();
  if (!a) return;
  note(a, 420, 0, 0.28, { volume: 0.1, slideTo: 380 });
  note(a, 400, 0.34, 0.4, { volume: 0.1, slideTo: 340 });
}

// Dr Axel speaks: a soft, bubbly little tune.
export function playBlub() {
  const a = worldAudio();
  if (!a) return;
  note(a, 330, 0, 0.12, { volume: 0.1, slideTo: 440 });
  note(a, 392, 0.14, 0.12, { volume: 0.1, slideTo: 523 });
  note(a, 494, 0.28, 0.18, { volume: 0.09, slideTo: 392 });
}

// Bubbling beakers: lots of quick rising bloops.
export function playBubbles(count = 8) {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < count; i++) {
    const f = 300 + Math.random() * 500;
    note(a, f, i * 0.11 + Math.random() * 0.05, 0.07, { volume: 0.05, slideTo: f * 1.8 });
  }
}

// Fish food landing on the water: a few soft plops.
export function playPlop() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 3; i++) note(a, 700 - i * 60, i * 0.22, 0.09, { volume: 0.06, slideTo: 260 });
}

// Volcano: a low rumble, then a whoosh.
export function playRumble() {
  const a = worldAudio();
  if (!a) return;
  note(a, 70, 0, 0.9, { type: 'sawtooth', volume: 0.05, slideTo: 50 });
  note(a, 90, 0.15, 0.7, { type: 'triangle', volume: 0.08, slideTo: 60 });
  note(a, 200, 0.6, 0.5, { type: 'sawtooth', volume: 0.03, slideTo: 900 });
}

// Magnet: paperclips clicking on, one after another.
export function playClink(count = 5) {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < count; i++) note(a, 2200 + i * 120, 0.15 + i * 0.12, 0.04, { type: 'square', volume: 0.02 });
}

// Telescope: a sparkly run of high notes.
export function playTwinkle() {
  const a = worldAudio();
  if (!a) return;
  [1568, 2093, 1760, 2349, 2637].forEach((f, i) => note(a, f, i * 0.1, 0.16, { volume: 0.04 }));
}

// Plant machine: a hum, then notes rising as the plant grows.
export function playGrow() {
  const a = worldAudio();
  if (!a) return;
  note(a, 110, 0, 2.6, { type: 'triangle', volume: 0.04 });
  [392, 440, 523.3, 587.3, 659.3, 784].forEach((f, i) => note(a, f, 0.3 + i * 0.45, 0.25, { volume: 0.06 }));
}

// Mr Inkwell speaks: a cheerful, wobbly little tune.
export function playGloop() {
  const a = worldAudio();
  if (!a) return;
  note(a, 262, 0, 0.14, { type: 'triangle', volume: 0.1, slideTo: 330 });
  note(a, 330, 0.16, 0.14, { type: 'triangle', volume: 0.1, slideTo: 262 });
  note(a, 392, 0.32, 0.22, { type: 'triangle', volume: 0.09, slideTo: 523 });
}

// Magnetic letters: a rattle of little clicks, then a bright chord as they land.
export function playJumble() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 14; i++) noise(a, i * 0.13 + Math.random() * 0.05, 0.03, { volume: 0.04, freq: 1800 + Math.random() * 2400, q: 5 });
  [523.3, 659.3, 784].forEach((f) => note(a, f, 2.2, 0.35, { volume: 0.05 }));
}

// Opening a book: one soft page turn.
export function playPage() {
  const a = worldAudio();
  if (!a) return;
  noise(a, 0, 0.18, { volume: 0.05, freq: 1400, q: 0.7 });
  noise(a, 0.12, 0.1, { volume: 0.03, freq: 2600, q: 1 });
}

// The flying book: soft page flaps.
export function playFlap() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 9; i++) noise(a, 0.2 + i * 0.3, 0.12, { volume: 0.05, freq: 900, q: 0.8 });
}

// The typewriter: fast clacks, then a ding at the end of the line.
export function playClack() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 18; i++) noise(a, i * 0.14 + Math.random() * 0.04, 0.025, { volume: 0.07, freq: 2600, q: 4 });
  note(a, 1760, 2.7, 0.5, { volume: 0.06 });
}

// The restless bookcase: books thumping down one after another.
export function playShuffle() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 6; i++) {
    noise(a, 0.2 + i * 0.32, 0.08, { volume: 0.05, freq: 500, q: 1 });
    note(a, 140 - i * 6, 0.2 + i * 0.32, 0.1, { type: 'triangle', volume: 0.06 });
  }
}

// A fact card popping up: a little two-note ding.
export function playPop() {
  const a = worldAudio();
  if (!a) return;
  note(a, 880, 0, 0.12, { volume: 0.08 });
  note(a, 1320, 0.07, 0.18, { volume: 0.07 });
}

// Arcade cabinets: a few random chiptune blips.
export function playBlips(count = 3) {
  const a = worldAudio();
  if (!a) return;
  const scale = [523.3, 587.3, 659.3, 784, 880, 1046.5];
  for (let i = 0; i < count; i++) {
    note(a, scale[Math.floor(Math.random() * scale.length)], i * 0.09, 0.08, { type: 'square', volume: 0.025 });
  }
}

// Water near the pond: a few soft, quiet trickles (played about every other second nearby).
export function playTrickle() {
  const a = worldAudio();
  if (!a) return;
  for (let i = 0; i < 3; i++) {
    noise(a, Math.random() * 0.7, 0.08 + Math.random() * 0.1, { volume: 0.012 + Math.random() * 0.01, freq: 1800 + Math.random() * 1600, q: 2 });
  }
  if (Math.random() < 0.3) note(a, 900 + Math.random() * 300, 0.3, 0.06, { volume: 0.015, slideTo: 1400 });
}

// A fish landing back in the pond: a small, soft splash.
export function playSplash() {
  const a = worldAudio();
  if (!a) return;
  noise(a, 0, 0.18, { volume: 0.03, freq: 1400, q: 1 });
  note(a, 520, 0.02, 0.1, { volume: 0.03, slideTo: 260 });
}

// The school bell, far away down a corridor: two soft, long notes.
export function playBell() {
  const a = worldAudio();
  if (!a) return;
  note(a, 880, 0, 1.4, { volume: 0.03 });
  note(a, 1320, 0, 0.9, { volume: 0.01 });
  note(a, 698, 0.55, 1.6, { volume: 0.028 });
}

// Trophy room music box: a little fanfare, played like a music box.
export function playFanfare() {
  const a = worldAudio();
  if (!a) return;
  [[523.3, 0], [523.3, 0.18], [523.3, 0.36], [659.3, 0.54], [784, 0.9], [659.3, 1.2], [784, 1.38], [1046.5, 1.6]]
    .forEach(([f, t], i) => note(a, f, t, i === 7 ? 0.7 : 0.22, { type: 'triangle', volume: 0.07 }));
}

// The hall party (a full house points jar): a bouncy little tune of our own, about seven seconds.
export function playPartyTune() {
  const a = worldAudio();
  if (!a) return;
  const beat = 0.21;
  const tune = [523.3, 659.3, 784, 659.3, 880, 784, 659.3, 0, 587.3, 698.5, 880, 698.5, 987.8, 880, 698.5, 0,
    523.3, 659.3, 784, 1046.5, 987.8, 880, 784, 698.5, 659.3, 587.3, 659.3, 784, 1046.5, 0, 1046.5, 0];
  tune.forEach((f, i) => { if (f) note(a, f, i * beat, beat * 0.9, { type: 'triangle', volume: 0.055 }); });
  const bass = [130.8, 196, 146.8, 220, 130.8, 196, 196, 130.8];
  bass.forEach((f, i) => { note(a, f, i * 4 * beat, beat * 1.4, { volume: 0.07 }); note(a, f * 1.5, (i * 4 + 2) * beat, beat, { volume: 0.045 }); });
}

// Wardrobe: a soft "ta-da" when something is equipped.
export function playTada() {
  const a = audio();
  if (!a) return;
  note(a, 784, 0, 0.12, { type: 'triangle', volume: 0.12 });
  note(a, 1046.5, 0.1, 0.35, { type: 'triangle', volume: 0.14 });
  note(a, 1318.5, 0.1, 0.35, { volume: 0.06 });
}

// Wardrobe: a coin jingle when something is bought.
export function playCoins(count = 5) {
  const a = audio();
  if (!a) return;
  for (let i = 0; i < count; i++) note(a, 1900 + (i % 2) * 500, i * 0.07, 0.09, { type: 'square', volume: 0.03 });
  note(a, 2637, count * 0.07, 0.3, { volume: 0.05 });
}
