// The intro tour inside the school (Part G2): each stop in js/data/tour.js shows its room with the
// world engine in tour mode (no character, camera moved along the stop's path), a caption and a
// sound. Rooms change with a quick fade and the room's name. Ends at the bathroom mirror.
//
// Also holds the tour's optional audio files: narration per line and background music, played only
// if the files exist in audio/tour/ (see AUDIO in js/data/tour.js).
import { askSkip } from './skip-ask.js';
import { el } from '../ui.js';
import { icon } from '../icons.js';
import { createWorld } from '../world/engine.js';
import { loadImages, TILE } from '../world/sprites.js';
import { ROOMS } from '../world/maps/rooms.js';
import {
  soundIsOn, worldSoundsOn, playWhoosh, playTrickle, playChalk, playPage, playBubbles, playTwinkle, playSplash, playPop, playRumble,
} from '../engine/sounds.js';
import { STOPS, LINES, AUDIO, SHOW_DORM } from '../data/tour.js';
import { furnish } from '../data/dorm.js';

const FADE = 0.3;           // seconds the screen takes to fade out before a new room
const TITLE_FOR = 1.8;      // seconds a room's name stays up
const LEAVE_MS = 500;       // the last fade into the character maker

// Room sounds a stop can ask for (sound: 'chalk' and so on).
const SOUNDS = {
  water: () => playTrickle(),
  chalk: () => playChalk(),
  page: () => playPage(),
  bubbles: () => playBubbles(6),
  twinkle: () => playTwinkle(),
  splash: () => playSplash(),
  rumble: () => playRumble(),
  sparkle: () => { playTwinkle(); setTimeout(playPop, 400); },
};

const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, v) => a + (b - a) * v;

// Where the camera looks at s seconds into a stop (tiles), easing between the path's points.
function along(path, s) {
  if (!path.length) return null;
  if (s <= path[0].at) return path[0];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    if (s <= b.at) {
      const v = smooth((s - a.at) / (b.at - a.at));
      return { x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) };
    }
  }
  return path[path.length - 1];
}

// ---------- Optional audio files (narration and music) ----------
// iPads only play sound after a tap, so unlock() is called from the "Start school year" tap; the
// same player is then reused for every line. A missing file is simply skipped.
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export function createTourAudio() {
  const voice = new Audio();
  const music = new Audio();
  music.loop = true;
  let musicOn = false;
  const quiet = (a) => { try { a.pause(); } catch { /* ignore */ } };
  return {
    unlock() {
      if (!soundIsOn()) return;
      voice.src = SILENT;
      voice.play().catch(() => {});
      if (worldSoundsOn()) {
        music.src = AUDIO.folder + AUDIO.music;
        music.volume = AUDIO.musicVolume;
        music.addEventListener('error', () => { musicOn = false; }, { once: true });
        musicOn = true;
        music.play().catch(() => { musicOn = false; });
      }
    },
    say(id) {
      if (!soundIsOn() || !id) return;
      voice.onerror = null;
      voice.src = `${AUDIO.folder}${id}.mp3`;
      voice.play().catch(() => {});
    },
    pause() { quiet(voice); quiet(music); },
    resume() {
      if (voice.currentTime > 0 && !voice.ended) voice.play().catch(() => {});
      if (musicOn) music.play().catch(() => {});
    },
    // Fades the music out over about a second, then stops everything.
    stop() {
      quiet(voice);
      if (!musicOn) { quiet(music); return; }
      musicOn = false;
      const start = music.volume;
      let step = 0;
      const timer = setInterval(() => {
        step += 1;
        try { music.volume = Math.max(0, start * (1 - step / 10)); } catch { /* iPads ignore volume */ }
        if (step >= 10) { clearInterval(timer); quiet(music); }
      }, 100);
    },
  };
}

// ---------- The rooms ----------
// prepareRooms() loads the pictures and puts the first room on screen (under the fly-through).
// Then play() runs the stops and resolves when the tour has reached the end.
// skippable: a Skip button and Back end it early (replays only). onSkip is called if so.
const ZOOM_CLOSE = 1.8; // how much closer a focus stop goes
const ZOOM_TIME = 1.1;  // seconds to zoom in, and to zoom out

export async function prepareRooms({ audio, skippable = false, cave = true }) {
  const stops = STOPS.filter((s) => ROOMS[s.room] && s.seconds > 0 && (cave || !s.cave));
  if (!stops.length) throw new Error('No tour stops');
  const images = await loadImages();

  const canvas = el('canvas', { class: 'tour-rooms-canvas', 'aria-hidden': 'true' });
  const title = el('p', { class: 'tour-room-title' });
  const caption = el('p', { class: 'tour-caption', 'aria-live': 'polite' });
  const stars = el('span', { class: 'star-chip tour-stars', 'aria-hidden': 'true' }, icon('star'), el('span', {}, 'Your stars'));
  const fade = el('div', { class: 'tour-fade' });
  const skip = skippable ? el('button', { class: 'world-btn tour-skip', type: 'button' }, 'Skip') : null;
  const layer = el('div', { class: 'tour-rooms', role: 'img', 'aria-label': 'A tour of Goshawk Academy' },
    canvas, fade, title, caption, stars, ...(skip ? [skip] : []));
  document.body.append(layer);

  let world = null;
  let openId = null;    // the room on screen
  let tourSpots = [];   // copies of the room's spots, so a stop can show a spot's "!" without touching ROOMS
  const look = (stop, s) => {
    let at = along(stop.path || [], s);
    if (!at || !world) return;
    // focus: zoom in on one thing while it is talked about, then back out before the stop ends.
    const f = stop.focus;
    let close = 1;
    if (f) {
      const ease = (v) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
      const v = ease((s - (f.from ?? 0.3)) / ZOOM_TIME) * ease((stop.seconds - 0.2 - s) / ZOOM_TIME);
      at = { x: at.x + (f.x - at.x) * v, y: at.y + (f.y - at.y) * v };
      close = 1 + (ZOOM_CLOSE - 1) * v;
    }
    world.closeUp(close);
    world.aim(at.x * TILE + TILE / 2, at.y * TILE + TILE / 2);
  };
  function openRoom(stop) {
    if (world) world.stop();
    openId = stop.room;
    const first = along(stop.path || [], 0) || ROOMS[stop.room].start;
    tourSpots = (ROOMS[stop.room].spots || []).map((sp) => ({ ...sp, glow: false }));
    let room = ROOMS[stop.room];
    // The cave switched off by a parent: the closed lid, as in the school (js/screens/world.js).
    if (!cave) room = { ...room, props: room.props.map((q) => (q.name === 'portal' ? { ...q, name: 'portal_closed' } : q)) };
    // The house points jar, shown half full (in the school it shows the family's own points).
    if (room.jarAt) {
      const { x, y, ox = 0 } = room.jarAt;
      room = { ...room, props: [...room.props, { name: 'house_jar_5', x, y, ox, oy: -4, block: [3, 1] }] };
    }
    if (stops.some((s) => s.show && s.room === stop.room)) {
      room = furnish(room, SHOW_DORM);
      room.npcs = room.npcs.map((n) => (n.place ? n : { ...n, stay: true, wander: SHOW_DORM.potter }));
    }
    world = createWorld(canvas, images, { ...room, spots: tourSpots }, {
      tour: true,
      zoom: stop.zoom || 1,
      entry: { x: Math.floor(first.x), y: Math.floor(first.y), dir: 'up' },
    });
    look(stop, 0);
  }
  openRoom(stops[0]);

  let ended = false;
  let skipped = false;
  let closeAsk = null; // set while "Skip?" is on screen, when the tour is held
  function close() {
    if (world) world.stop();
    world = null;
    layer.classList.add('leaving');
    setTimeout(() => layer.remove(), LEAVE_MS);
  }

  function play() {
    const starts = [];
    let total = 0;
    for (const s of stops) { starts.push(total); total += s.seconds; }
    return new Promise((resolve) => {
      let t = 0;
      let last = null;
      let index = -1;
      let fading = false;
      let shownCaption = false;
      let shownTitle = false;
      let sparkles = 0;

      const end = () => {
        if (ended) return;
        ended = true;
        audio.stop();
        caption.classList.remove('on');
        resolve(skipped);
      };
      if (skip) skip.addEventListener('click', () => {
        if (closeAsk || ended) return;
        audio.pause();
        closeAsk = askSkip(layer, 'Skip the video?', {
          onSkip: () => { closeAsk = null; skipped = true; end(); },
          onKeep: () => { closeAsk = null; audio.resume(); },
        });
      });

      function begin(i) {
        const stop = stops[i];
        index = i;
        sparkles = 0;
        const changed = stop.room !== openId;
        if (changed) openRoom(stop);
        // A stop can show the bouncing "!" over one spot (the notice board), as it looks in the school.
        for (const sp of tourSpots) sp.glow = Boolean(stop.glow) && sp.id === stop.glow;
        fade.classList.remove('on');
        fading = false;
        if (stop.title) { title.textContent = stop.title; title.classList.add('on'); shownTitle = true; }
        caption.textContent = LINES[stop.caption] || '';
        caption.dataset.line = stop.caption || '';
        shownCaption = false;
        if (SOUNDS[stop.sound]) SOUNDS[stop.sound]();
        if (changed) playWhoosh({ length: 0.8, volume: 0.04 });
        audio.say(stop.caption);
      }

      function frame(now) {
        if (ended) return;
        if (closeAsk) { last = now; requestAnimationFrame(frame); return; }
        if (last !== null) t += Math.min(0.05, (now - last) / 1000);
        last = now;
        if (window.__tourTest !== undefined) t = window.__tourTest;
        if (t >= total) { end(); return; }
        let i = 0;
        while (i + 1 < stops.length && t >= starts[i + 1]) i += 1;
        if (i !== index) begin(i);
        const stop = stops[i];
        const s = t - starts[i];
        look(stop, s);
        // Caption: in just after the stop starts, out just before it ends (the last one stays).
        const last2 = i === stops.length - 1;
        const capOn = s >= 0.4 && (last2 || s < stop.seconds - 0.35);
        if (capOn !== shownCaption) { caption.classList.toggle('on', capOn); shownCaption = capOn; }
        if (shownTitle && s >= TITLE_FOR) { title.classList.remove('on'); shownTitle = false; }
        // Fade out just before a new room.
        const next = stops[i + 1];
        if (next && next.room !== stop.room && !fading && s >= stop.seconds - FADE) { fade.classList.add('on'); fading = true; }
        // The mirror sparkles a few times, and the star chip appears.
        if (stop.sparkle && world && sparkles < 3 && s >= 0.8 + sparkles * 1.6) {
          const spot = (ROOMS[stop.room].spots || []).find((p) => p.id === stop.sparkle);
          if (spot) world.sparkle(spot);
          sparkles += 1;
        }
        stars.classList.toggle('on', Boolean(stop.stars) && s >= 2.2);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  // Back: asks to skip, or closes the question if it is already up.
  const back = () => { if (closeAsk) closeAsk(); else if (skip) skip.click(); };

  return { play, close, back };
}
