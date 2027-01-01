// A picture frame, up close: its picture big, and a button to put in one from this device.
// The pictures are kept by js/data/artwork.js; the frames are listed in js/content/world/frames.js.
import { el, openPopup, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak } from '../engine/voice.js';
import { playPop, playTada, playTwinkle } from '../engine/sounds.js';
import { FRAMES, FRAME_NEWS } from '../content/world/frames.js';
import { artworkOf, removeArtwork, saveArtwork, shrinkPicture } from '../data/artwork.js';

// A pop-up whose contents can be changed while it is open. mustPress: only its own button closes it, not a tap
// outside it or the device's back button.
function frameBox({ mustPress = false } = {}) {
  let open = true;
  const close = () => { if (!open) return; open = false; forget(); overlay.remove(); };
  const forget = openPopup(mustPress ? () => {} : close);
  const dialog = el('div', { class: 'dialog frame-dialog' });
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === overlay && !mustPress) close(); } }, dialog);
  document.body.append(overlay);
  return { close, isOpen: () => open, fill: (...nodes) => { if (open) { dialog.replaceChildren(...nodes.filter(Boolean)); dialog.scrollTop = 0; } } };
}

const button = (label, onclick, ghost) => el('button', { class: ghost ? 'btn btn-ghost' : 'btn', onclick }, label);

export function openFrame(child, id) {
  const frame = FRAMES[id];
  const box = frameBox();
  // Kept on the page while the frame is open: iPads can ignore a file chooser that is not.
  const picker = el('input', { type: 'file', accept: 'image/*', class: 'frame-picker', tabindex: '-1', 'aria-hidden': 'true' });
  const choose = () => { picker.value = ''; picker.click(); };
  const fill = (...nodes) => box.fill(...nodes, picker);
  const big = (src, alt) => el('img', { class: 'dorm-photo', src, alt });
  const problem = (text) => (text ? el('p', { class: 'msg msg-error', role: 'alert' }, text) : null);

  function look(wrong) {
    const mine = artworkOf(child.id, id);
    fill(
      el('h2', {}, mine ? 'My artwork' : frame.title),
      mine ? big(mine, 'The picture you chose') : frame.src ? big(frame.src, frame.alt) : el('div', { class: 'art-empty' }, 'This frame is waiting for your art!'),
      problem(wrong),
      el('div', { class: 'row' },
        button('Close', box.close, true),
        mine ? button('Put original back', putBack, true) : null,
        button('Change artwork', choose)));
  }

  picker.addEventListener('change', async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;
    fill(el('h2', {}, 'Getting your picture ready...'));
    try { preview(await shrinkPicture(file)); } catch { look('That picture could not be opened. Try a different one.'); }
  });

  // Nothing is saved until the child has seen it in the frame and said yes.
  function preview(src, wrong) {
    const hang = button('Hang it up', async () => {
      fill(el('h2', {}, 'Hanging your picture...'), big(src, 'The picture you chose'));
      try { await saveArtwork(child.id, id, src); } catch { preview(src, 'Your picture could not be saved. Check the internet connection and try again.'); return; }
      if (!box.isOpen()) return;
      playTada();
      look();
    });
    playPop();
    fill(el('h2', {}, 'Hang this one up?'), big(src, 'The picture you chose'), problem(wrong),
      el('div', { class: 'row' }, button('Cancel', () => look(), true), button('Pick another', choose, true), hang));
  }

  async function putBack() {
    const yes = await confirmBox({ title: 'Put the original back?', text: 'Your picture will be taken down and deleted from the school. The one on your device is not touched.', confirmLabel: 'Put it back', cancelLabel: 'Keep mine' });
    if (!yes || !box.isOpen()) return;
    fill(el('h2', {}, 'Putting the original back...'));
    try { await removeArtwork(child.id, id); } catch { look('That did not work. Check the internet connection and try again.'); return; }
    playPop();
    look();
  }

  playPop();
  look();
}

// The child's own pictures, for drawing in the small frames on the walls: give it a frame's id, get a picture
// ready to draw, or null while there is none.
export function frameArt(childId) {
  const ready = new Map(); // id, then { src, img }
  return (id) => {
    const src = artworkOf(childId, id);
    if (!src) { ready.delete(id); return null; }
    let mine = ready.get(id);
    if (!mine || mine.src !== src) {
      mine = { src, img: new Image() };
      mine.img.src = src;
      ready.set(id, mine);
    }
    return mine.img.complete && mine.img.naturalWidth ? mine.img : null;
  };
}

// The message about changing pictures: once for each child on a device. It waits for a quiet moment, and stays
// until Continue is pressed, as children tap all over the screen (Scott, 1 Jan 2027). Only then does it count as seen.
// frameNews2: said once more to children who tapped the first version away by accident.
// The key holds the child's id, so a fresh start (resetChild) lets it be said again.
export function frameNews(child, { here, quiet }) {
  const key = `goshawk.frameNews2.${child.id}`;
  try { if (localStorage.getItem(key)) return; } catch { return; }
  const wait = setInterval(() => {
    if (!here()) { clearInterval(wait); return; }
    if (!quiet() || document.querySelector('.overlay, .wm-overlay, .school-map')) return;
    clearInterval(wait);
    playTwinkle();
    const box = frameBox({ mustPress: true });
    const done = () => { try { localStorage.setItem(key, '1'); } catch { /* may be said again */ } box.close(); };
    box.fill(el('h2', {}, FRAME_NEWS.title), el('p', { 'data-audio-id': FRAME_NEWS.id }, FRAME_NEWS.text),
      el('div', { class: 'row' },
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(FRAME_NEWS.text) }, icon('speaker')) : null,
        button('Continue', done)));
  }, 1200);
}
