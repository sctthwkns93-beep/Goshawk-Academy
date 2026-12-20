// The first-time intro tour (Part G, see app/intro-tour-design.md): the acceptance letter, then a
// fly-through of the school built from the school's own art.
//
// Every line of text has a stable ID, so recorded narration (for example ElevenLabs clips named
// audio/tour/<id>.mp3) can be added later without changing any code.
//
// Adding a room to the tour later: add one entry to STOPS and its caption line to LINES.

// The acceptance letter. {name} is replaced with the child's nickname.
export const LETTER = {
  front: { id: 'tour.letter.front', text: '{name}' },
  frontNote: { id: 'tour.letter.front_note', text: 'Goshawk Academy' },
  hint: { id: 'tour.letter.hint', text: 'Tap the seal to open' },
  body: [
    { id: 'tour.letter.1', text: 'Dear {name},' },
    { id: 'tour.letter.2', text: 'I am very pleased to offer you a place at Goshawk Academy, starting today.' },
    { id: 'tour.letter.3', text: 'Your classrooms are ready. There is maths to work out, stories to read and science experiments to try, plus games to play and stars to earn along the way.' },
    { id: 'tour.letter.4', text: 'Do your best, have fun, and remember that mistakes are how we learn.' },
    { id: 'tour.letter.5', text: 'See you in the hall!' },
  ],
  signature: { id: 'tour.letter.sign', text: 'Scott Hawkins' },
  role: { id: 'tour.letter.role', text: 'Head Teacher, Goshawk Academy' },
  button: { id: 'tour.letter.start', text: 'Start school year' },
};

// Captions shown during the tour (and later read aloud). Agreed with Scott 19 Dec 2026.
export const LINES = {
  'tour.front': 'Welcome to Goshawk Academy!',
  'tour.hall': 'This is the hall. Every classroom starts here.',
  'tour.notice': 'The notice board. Daily tasks earn bonus stars, and there is a secret to find every day.',
  'tour.maths': 'The Maths room. Times tables, problems and quick-fire sums.',
  'tour.english': 'The English room, for reading, spelling and writing.',
  'tour.science': 'The Science room. Try experiments and find out how things work.',
  'tour.trophy': 'The trophy room. Your badges and cups go here.',
  'tour.bathroom': 'The changing room. That mirror is more than it looks.',
  'tour.mirror': 'This is the Wardrobe. Spend your stars on new outfits here. First, let\'s make you!',
};

// Optional sound files, played if they are there (nothing plays until they are added):
//   audio/tour/music.mp3  quiet background music for the whole tour
//   audio/tour/<id>.mp3   narration for a line, for example audio/tour/tour.hall.mp3
export const AUDIO = { folder: 'audio/tour/', music: 'music.mp3', musicVolume: 0.35 };

// The outside of the school: same crest and clouds as the launch animation (js/screens/intro.js),
// then a slower sweep across the front before going in through the doors.
// Times are in seconds from the start of the fly-through. Camera points are in pixels of the school
// picture (img/intro/school.png, 480 x 480); zoom 1 shows the whole front, 2 is twice as close.
export const OUTSIDE = {
  id: 'front',
  caption: 'tour.front',
  captionAt: [3.0, 7.6],
  time: {
    cover: [0, 0.35],
    crest: [0.15, 1.7],
    hole: [0.5, 1.4],
    clouds: [0.9, 2.8],
    tilt: [1.1, 3.0],
    swoop: [9.2, 10.9],
    doors: [9.4, 10.1],
    glow: [10.1, 10.7],
    school: 9.2,
  },
  // The sweep, after the view has dropped from the sky (time.tilt ends). at: seconds after that.
  path: [
    { at: 0, x: 240, y: 265, zoom: 1 },      // the whole front
    { at: 1.4, x: 105, y: 245, zoom: 1.9 },  // in on the left wing
    { at: 3.0, x: 240, y: 185, zoom: 2.3 },  // up to the crest over the doors
    { at: 4.6, x: 375, y: 245, zoom: 1.9 },  // across to the right wing
    { at: 6.2, x: 240, y: 265, zoom: 1 },    // back out to the whole school, then in through the doors
  ],
  sounds: [
    { at: 0.15, sound: 'whoosh' },
    { at: 9.2, sound: 'whoosh_soft' },
    { at: 9.4, sound: 'doors' },
  ],
};

// The rooms, in tour order.
//   room: the map id in js/world/maps (ROOMS). A stop in the same room as the one before carries
//         straight on (no fade), like the bathroom and then its mirror.
//   title: shown as the room fades in.
//   seconds: how long the stop lasts. path: where the camera looks, in tiles ({ at, x, y }, at in
//         seconds from the start of the stop); it eases from point to point and stops at the walls.
//   zoom: 1 is the school's usual view, below 1 shows more of the room (only used as a room fades in).
//   sound: one of the room sounds in js/screens/tour.js (SOUNDS), played as the stop starts.
//   sparkle: optional spot id that sparkles during the stop. stars: true shows the star chip.
export const STOPS = [
  { id: 'hall', room: 'atrium', title: 'The hall', caption: 'tour.hall', seconds: 7.5, zoom: 0.85, sound: 'water',
    path: [{ at: 0, x: 21, y: 21 }, { at: 3.6, x: 21, y: 12 }, { at: 7.5, x: 21, y: 6 }] },
  // Still in the hall (no fade): a quick look at the notice board, added 20 Dec 2026.
  { id: 'notice', room: 'atrium', caption: 'tour.notice', seconds: 5, sound: 'sparkle', sparkle: 'notice', glow: 'notice',
    path: [{ at: 0, x: 21, y: 6 }, { at: 3.5, x: 10, y: 6 }, { at: 5, x: 9, y: 6 }] },
  { id: 'maths', room: 'sumerset', title: 'Maths', caption: 'tour.maths', seconds: 7, sound: 'chalk',
    path: [{ at: 0, x: 19, y: 8 }, { at: 3.5, x: 11, y: 4 }, { at: 7, x: 5, y: 10 }] },
  { id: 'english', room: 'verbshire', title: 'English', caption: 'tour.english', seconds: 7, sound: 'page',
    path: [{ at: 0, x: 16, y: 12 }, { at: 3.5, x: 16, y: 4 }, { at: 7, x: 5, y: 9 }] },
  { id: 'science', room: 'fossil_falls', title: 'Science', caption: 'tour.science', seconds: 7, sound: 'bubbles',
    path: [{ at: 0, x: 3, y: 8 }, { at: 3.5, x: 8, y: 4 }, { at: 7, x: 18, y: 9 }] },
  { id: 'trophy', room: 'trophy', title: 'Trophy room', caption: 'tour.trophy', seconds: 7, sound: 'twinkle',
    path: [{ at: 0, x: 14, y: 20 }, { at: 3.5, x: 14, y: 12 }, { at: 7, x: 14, y: 5 }] },
  { id: 'bathroom', room: 'bathroom', title: 'Changing room', caption: 'tour.bathroom', seconds: 6, sound: 'splash',
    path: [{ at: 0, x: 10, y: 12 }, { at: 6, x: 10, y: 7 }] },
  { id: 'mirror', room: 'bathroom', caption: 'tour.mirror', seconds: 6.5, sound: 'sparkle', sparkle: 'mirror', stars: true,
    path: [{ at: 0, x: 10, y: 7 }, { at: 2, x: 10.5, y: 5 }] },
];

// Fills in the child's name.
export const fill = (text, name) => text.replace(/\{name\}/g, name || 'new pupil');
