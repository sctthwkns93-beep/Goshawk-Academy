// Read aloud. A swappable module: today it uses the device's built-in voice; later it can play
// pre-recorded audio files (for example ElevenLabs) matched by each question's ID.
//
// speak(text, { id }) reads the text. id is the question or message ID (unused for now; a
// recorded-audio version would look up audio/<id>.mp3 and fall back to the device voice).

const RATE = 0.9;
let voice = null;

function synth() {
  return 'speechSynthesis' in window ? window.speechSynthesis : null;
}

function chooseVoice() {
  const s = synth();
  if (!s) return;
  const voices = s.getVoices();
  voice = voices.find((v) => v.lang === 'en-GB' && v.localService)
    || voices.find((v) => v.lang === 'en-GB')
    || voices.find((v) => v.lang && v.lang.startsWith('en'))
    || null;
}

if (synth()) {
  chooseVoice();
  synth().addEventListener?.('voiceschanged', chooseVoice);
}

export function canSpeak() {
  return Boolean(synth());
}

export function speak(text) {
  const s = synth();
  if (!s || !text) return;
  s.cancel();
  if (!voice) chooseVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = RATE;
  if (voice) u.voice = voice;
  s.speak(u);
}

export function stopSpeaking() {
  const s = synth();
  if (s) s.cancel();
}

// Makes symbols sound natural when read out, for example "7 x 8 = ?" becomes "7 times 8 equals what".
export function spokenForm(text) {
  return String(text)
    .replace(/\s*=\s*\?/g, ' equals what?')
    .replace(/(\d)\s*[x×]\s*(\d)/g, '$1 times $2')
    .replace(/(\d)\s*÷\s*(\d)/g, '$1 divided by $2')
    .replace(/(\d)\s*\+\s*(\d)/g, '$1 plus $2')
    .replace(/(\d)\s*[-−]\s*(\d)/g, '$1 minus $2')
    .replace(/\s=\s/g, ' equals ')
    .replace(/\s\+\s/g, ' plus ')
    .replace(/\s[-−]\s/g, ' minus ')
    .replace(/\s[x×]\s/g, ' times ')
    .replace(/\s÷\s/g, ' divided by ')
    .replace(/£(\d+)\.(\d{2})/g, (all, pounds, pence) => {
      const p = Number(pence);
      const penceWords = p ? `${p} ${p === 1 ? 'penny' : 'pence'}` : '';
      if (pounds === '0') return penceWords || '0 pence';
      const poundWords = `${pounds} ${pounds === '1' ? 'pound' : 'pounds'}`;
      return penceWords ? `${poundWords} and ${penceWords}` : poundWords;
    })
    .replace(/(\d+)p\b/g, (all, n) => `${n} ${n === '1' ? 'penny' : 'pence'}`);
}
