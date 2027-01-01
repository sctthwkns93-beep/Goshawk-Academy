// Every picture frame in the school. A child can put their own picture in any of them (js/screens/frame.js).
// Each has a fixed id, which must never change: children's pictures are saved under it (lowercase letters,
// numbers and _ only). src and alt are the original picture, shown until a child changes it. src: null is an
// empty frame.
// To add a frame: a line here, then frame: 'its_id' on both its prop and its spot in the room's map. A new kind
// of frame also needs window in js/world/sprites.js: where its picture goes (x, y, w, h).
export const FRAMES = {
  hall_1: { title: 'Artwork', src: null, alt: '' }, // corridor to English, left; upstairs, left of Maths, with the second floor
  hall_2: { title: 'Artwork', src: null, alt: '' }, // corridor to English, right; upstairs, right of Maths, with the second floor
  hall_3: { title: 'Artwork', src: null, alt: '' }, // beside the Hall Arcade
  hall_4: { title: 'Artwork', src: null, alt: '' }, // by the Maths door
  hall_5: { title: 'Artwork', src: null, alt: '' }, // by the Science door
  landing_1: { title: 'Artwork', src: null, alt: '' }, // upstairs, by English
  landing_2: { title: 'Artwork', src: null, alt: '' }, // upstairs, by Science
  dorm_1: { title: 'Our photo', src: 'img/ui/dorm-photo.jpg', alt: 'A drawing of an elf sitting on a shelf between two presents' },
  dorm_2: { title: 'Our photo', src: 'img/ui/dorm-photo-2.jpg', alt: 'A painting of a young wizard holding a wand with a green glow' },
};

// Said once to each child (js/screens/frame.js).
export const FRAME_NEWS = {
  id: 'frames.news',
  title: 'Make it yours!',
  text: 'New! Tap the picture frames in the hall and your Dorm to add your own art!',
};
