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

// Captions shown during the tour (and later read aloud). DRAFTS: exact wording still to be agreed.
export const LINES = {
  'tour.front': 'Welcome to Goshawk Academy!',
  'tour.hall': 'This is the hall. Every room opens off it.',
  'tour.maths': 'Maths, for times tables, problems and quick-fire sums.',
  'tour.english': 'English, for reading, spelling and grammar.',
  'tour.science': 'Science, for experiments and finding out how things work.',
  'tour.trophy': 'The trophy room, where your badges and cups are kept.',
  'tour.bathroom': 'The bathroom. The mirror is your Wardrobe.',
  'tour.mirror': 'Spend your stars on new looks here. First, let\'s make you!',
};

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

// The rooms, in tour order. room: the map id in js/world/maps (ROOMS). Camera paths, timings and
// sounds are filled in at G2, when the rooms are toured inside.
export const STOPS = [
  { id: 'hall', room: 'atrium', caption: 'tour.hall', path: [], sound: null },
  { id: 'maths', room: 'sumerset', caption: 'tour.maths', path: [], sound: null },
  { id: 'english', room: 'verbshire', caption: 'tour.english', path: [], sound: null },
  { id: 'science', room: 'fossil_falls', caption: 'tour.science', path: [], sound: null },
  { id: 'trophy', room: 'trophy', caption: 'tour.trophy', path: [], sound: null },
  { id: 'bathroom', room: 'bathroom', caption: 'tour.bathroom', path: [], sound: null },
  { id: 'mirror', room: 'bathroom', caption: 'tour.mirror', path: [], sound: null },
];

// Fills in the child's name.
export const fill = (text, name) => text.replace(/\{name\}/g, name || 'new pupil');
