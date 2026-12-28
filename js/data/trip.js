// One trip with the globe (project doc app/geography-trips.md): a new jungle every time, kept until the
// child goes again or closes the app. Nothing is saved yet apart from the time played.
import { makeJungle, SQUARE } from '../world/maps/amazon.js';
import { paintJungle } from '../world/amazon.js';
import { CLUE_PHOTOS, MISSIONS, squareName, usesLetters } from '../content/amazon.js';

export const SUPPLIES = 5;
let trip = null;
const lastKey = (childId) => `goshawk.trip.${childId}.mission`;

// Starts a trip. Returns the id of its map. Never the same mission twice running.
export function startTrip(child, roll = Math.random) {
  let last = null;
  try { last = localStorage.getItem(lastKey(child.id)); } catch { /* any mission will do */ }
  const choice = Object.keys(MISSIONS).filter((m) => m !== last);
  const mission = choice[Math.floor(roll() * choice.length)];
  try { localStorage.setItem(lastKey(child.id), mission); } catch { /* not important */ }
  const land = makeJungle({ mission, roll });
  const id = `trip-${Date.now().toString(36)}`;
  // Four figure references start somewhere different each time, as on a real map.
  const grid = { letters: usesLetters(child.year_group), across: land.W / SQUARE, up: land.H / SQUARE, east: 11 + Math.floor(roll() * 78), north: 11 + Math.floor(roll() * 78) };
  trip = { childId: child.id, place: 'amazon', mission, land, grid, square: squareName(grid, ...land.goal.square), supplies: SUPPLIES, most: SUPPLIES, done: false, told: false,
    creep: false, clue: false, photos: {} }; // photos: the best of each animal, { stars, src }
  const ground = paintJungle(land);
  trip.picture = ground;
  const { x, y } = land.goal;
  trip.room = {
    id, name: 'The Amazon rainforest', dig: true, trip, outside: '#1d3d29', wide: true,
    grid: land.grid, floor: 'geo_slate', wall: 'geo_paper', shadows: true, ground,
    rough: land.mud, // a tapped walk goes round the mud if it can
    props: land.props,
    spots: [
      { id: 'canoe', ...land.canoe, label: 'Go home in the canoe', tag: 'Canoe', colour: 'hall', trek: 'canoe' },
      { id: 'mission', x: x - 1, y, w: 3, h: 1, label: 'Look closely', trek: 'mission' },
    ],
    start: land.start, entries: {},
  };
  return id;
}

export const tripOf = (childId) => (trip && trip.childId === childId ? trip : null);
export const tripRoom = (childId, id) => (trip && trip.childId === childId && trip.room.id === id ? trip.room : null);
export function endTrip() { trip = null; }

// A photo: the best of each animal is kept (the newest, if it is as good). Returns whether it is a new kind,
// and whether it has just earned the clue.
export function keepPhoto({ kind, stars, src }) {
  const before = trip.photos[kind];
  if (!before || stars >= before.stars) trip.photos[kind] = { stars, src };
  const clue = !trip.clue && !trip.done && Object.keys(trip.photos).length >= CLUE_PHOTOS;
  if (clue) trip.clue = true;
  return { fresh: !before, clue };
}

// The flag goes up beside what was found, and stays for the rest of the trip.
export function plantFlag() {
  trip.done = true;
  const { x, y } = trip.land.goal;
  trip.land.props.push({ name: 'amz_flag', x: x + 1, y: y, ox: 6, sort: 4 });
}
