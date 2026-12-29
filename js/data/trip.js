// One trip with the globe (project doc app/geography-trips.md): a new jungle every time, kept until the
// child goes again or closes the app. Coins, stars and the best photos are saved as they are earned
// (js/data/dig-save.js, js/data/trip-photos.js).
import { makeLand, marksRound, SQUARE, trailFrom } from '../world/maps/amazon.js';
import { mendBridge, paintJungle } from '../world/amazon.js';
import { ladderFor, paintDesert } from '../world/sahara.js';
import { PACKS, mapClue, mapMarks, trailClue, trailLegs, trailPoints } from '../content/trip-puzzles.js';
import { QUIZ_PASS, quizTopics } from '../content/trip-quiz.js';
import { MIX_SUPPLIES, tripGear } from '../content/trip-gear.js';
import { changeDig, digOf, sendDig } from './dig-save.js';
import { CLUE_PHOTOS, squareName, usesLetters } from '../content/amazon.js';
import { TRIPS } from '../content/trip-places.js';

// As the lives are in the Time Machine (Scott, 29 Dec 2026): 5 to start with, and a satchel found on the way can make it 6.
export const SUPPLIES = 5;
export const MOST_SUPPLIES = 6;
// Coins (Scott, 28 Dec 2026): for each star of the best photo of each animal, the puzzle, and the mission.
export const TRIP_COINS = { star: 5, puzzle: 10, mission: 60 };
let trip = null;
const lastKey = (childId, place) => `goshawk.trip.${childId}.${place === 'amazon' ? '' : `${place}.`}mission`;
const puzzleKey = (childId) => `goshawk.trip.${childId}.puzzle`;

// Starts a trip. place: one of TRIPS. packed: the ids of what is in the bag. Returns the id of its map. Never the same mission twice running.
export function startTrip(child, place, packed = [], roll = Math.random) {
  const info = TRIPS[place];
  let last = null;
  try { last = localStorage.getItem(lastKey(child.id, place)); } catch { /* any mission will do */ }
  const choice = Object.keys(info.missions).filter((m) => m !== last);
  const mission = choice[Math.floor(roll() * choice.length)];
  try { localStorage.setItem(lastKey(child.id, place), mission); } catch { /* not important */ }
  // One puzzle a trip (Scott, 28 Dec 2026), and never the same one twice running. Both mend a bridge.
  // rope: measure the stream and choose the right rope. compass: dig up a rope by following a compass clue.
  let before = null;
  try { before = localStorage.getItem(puzzleKey(child.id)); } catch { /* either will do */ }
  // The Sahara has one of its own. map: dig up a rope ladder by reading an old map and its key.
  const puzzle = place === 'sahara' ? 'map' : before === 'rope' ? 'compass' : before === 'compass' ? 'rope' : roll() < 0.5 ? 'rope' : 'compass';
  try { if (puzzle !== 'map') localStorage.setItem(puzzleKey(child.id), puzzle); } catch { /* not important */ }
  const land = makeLand({ place, mission, points: trailPoints(child.year_group), legs: trailLegs(child.year_group), roll });
  const id = `trip-${Date.now().toString(36)}`;
  // Four figure references start somewhere different each time, as on a real map.
  const grid = { letters: usesLetters(child.year_group), across: land.W / SQUARE, up: land.H / SQUARE, east: 11 + Math.floor(roll() * 78), north: 11 + Math.floor(roll() * 78) };
  const has = (item) => packed.includes(item) && PACKS[place].some((p) => p.id === item && p.good);
  // From the explorer's shop. Trail mix is eaten on this trip.
  const gear = tripGear(digOf(child));
  if (gear.mix) { changeDig(child, { mix: false }); sendDig(child); }
  const supplies = SUPPLIES + (gear.mix ? MIX_SUPPLIES : 0);
  const square = squareName(grid, ...land.goal.square);
  trip = { childId: child.id, place, pre: info.pre, mission, land, grid, square, supplies, most: MOST_SUPPLIES, brisk: Number(has('bottle')) + Number(has('hat')), done: false, told: false,
    jacket: has('jacket') || has('headscarf'), // keeps off the rain, or the sandstorm
    boots: has('boots'), year: child.year_group,
    gear, kit: gear.kit, // kit: the first aid kit has not been used yet on this trip
    // The clue is the grid square, given once enough photos have been taken. Every photo counts, however many stars.
    clue: false, shots: 0, puzzle,
    // The compass puzzle, while its rope is still buried (on), and the rope once it has been dug up.
    trail: { on: puzzle !== 'rope', at: { ...land.stone }, number: 0, marks: [], clue: null, right: null }, rope: false,
    // The explorer's notes, each with the topic it helps with, and the questions once the mission is found (startQuiz).
    notes: quizTopics(place, child.year_group, roll).map((topic, n) => ({ topic, ...land.notes[n], got: false })), quiz: null,
    earned: 0, creep: false, photos: {} }; // photos: the best of each animal, { stars, src }
  const ground = (place === 'sahara' ? paintDesert : paintJungle)(land);
  trip.room = {
    id, name: info.name, dig: true, trip, outside: info.outside, wide: true,
    grid: land.grid, floor: 'geo_slate', wall: 'geo_paper', shadows: true, ground,
    rough: land.mud, // a tapped walk goes round the mud if it can
    props: land.props,
    start: land.start, entries: {},
  };
  layOut();
  return id;
}

// What can be used just now, and which bridges are still down. The screen starts the map again after a change.
function layOut() {
  const { land, room, trail } = trip;
  const { x, y } = land.goal;
  const { ride, cross, stone } = TRIPS[trip.place].words.spots;
  const down = land.bridges.map((b, n) => ({ ...b, n })).filter((b) => !b.mended);
  room.blocked = down.map((b) => [b.x, b.y, b.w, b.h]);
  room.spots = [
    { id: 'canoe', ...land.canoe, label: ride[0], tag: ride[1], colour: 'hall', trek: 'canoe' },
    { id: 'mission', x: x - 1, y, w: 3, h: 1, label: 'Look closely', trek: 'mission' },
    ...down.map((b) => ({ id: `bridge${b.n}`, x: b.x, y: b.y, w: b.w, h: b.h, stand: b.stand, label: cross[0], tag: cross[1], colour: 'dig', trek: 'bridge', bridge: b.n })),
    ...(!trail.on ? [] : [{ id: 'stone', x: trail.at.x, y: trail.at.y, w: 1, h: 1, stand: trail.at, label: stone[0], trek: 'stone', ...(trail.number ? {} : { tag: stone[1], colour: 'trophy' }) }]),
    ...trail.marks.map((m, n) => ({ id: `mark${n}`, x: m.x, y: m.y, w: 1, h: 1, stand: { x: m.x, y: m.y }, label: 'Dig here', trek: 'mark', mark: n })),
  ];
}

// The questions at the mission (js/content/trip-quiz.js), one on each of the trip's notes, in any order. stage: 'asking' until
// all have been answered, then 'passed', 'note' (a note that would have helped was missed, so find it) or
// 'again' (they have the note: one fresh question on it).
export function startQuiz() {
  trip.quiz ||= { stage: 'asking', topics: trip.notes.map((n) => [Math.random(), n.topic]).sort((a, b) => a[0] - b[0]).map(([, t]) => t), at: 0, wrong: [], topic: null };
  return trip.quiz;
}
// An answer to one of the first questions. Returns the stage.
export function markQuiz(right) {
  const { quiz } = trip;
  if (!right) quiz.wrong.push(quiz.topics[quiz.at]);
  quiz.at += 1;
  if (quiz.at < quiz.topics.length) return quiz.stage;
  quiz.right = quiz.topics.length - quiz.wrong.length;
  if (quiz.right >= QUIZ_PASS) quiz.stage = 'passed';
  else if (missed().length) quiz.stage = 'note';
  else { quiz.stage = 'again'; [quiz.topic] = quiz.wrong; }
  return quiz.stage;
}
// The notes still lying about for questions that went wrong.
const missed = () => trip.notes.filter((n) => !n.got && trip.quiz.wrong.includes(n.topic));
// The notes to show on the map: all of them, or only those that help once the questions have gone wrong.
export const notesOnMap = (t) => t.notes.filter((n) => !n.got && (!t.quiz || t.quiz.stage === 'asking' || (t.quiz.stage === 'note' && t.quiz.wrong.includes(n.topic))));
export function takeNote(n) {
  const note = trip.notes[n];
  note.got = true;
  const { quiz } = trip;
  if (quiz && quiz.stage === 'note' && quiz.wrong.includes(note.topic)) Object.assign(quiz, { stage: 'again', topic: note.topic });
  return note.topic;
}
export function passQuiz() { trip.quiz.stage = 'passed'; }

// A supply is about to be lost. The first aid kit takes the first of each trip. Returns whether it did.
export function loseSupply(t = trip) {
  if (t.kit) { t.kit = false; return true; }
  t.supplies = Math.max(0, t.supplies - 1);
  return false;
}

export function mend(n) {
  const b = trip.land.bridges[n];
  b.mended = true;
  if (trip.place === 'sahara') trip.land.props.push(ladderFor(b)); else mendBridge(trip.room.ground, b);
  layOut();
}

// Lays the marks round where the trail has got to, with a clue to one of them. Until the last, that one
// must be a place the trail can go on from. again: after a wrong one, so a different clue if there is one.
export function nextMarks(again = false, random = Math.random) {
  const { land, trail, year } = trip;
  const { clear, points, legs } = land;
  if (!again) trail.number += 1;
  if (trip.puzzle === 'map') {
    if (!again) trail.marks = mapMarks(marksRound(clear, trail.at.x, trail.at.y, points), year, random);
    trail.clue = mapClue(trail.marks, year, again ? trail.right : null, random);
    trail.right = trail.clue.right;
    layOut();
    return;
  }
  trail.marks = marksRound(clear, trail.at.x, trail.at.y, points);
  const left = legs - trail.number; // still to find after this one
  const good = trail.marks.map((m, n) => n).filter((n) => !left || trailFrom(clear, trail.marks[n].x, trail.marks[n].y, points, left));
  const fresh = good.filter((n) => n !== trail.right || !again);
  const from = fresh.length ? fresh : good;
  trail.right = from[Math.floor(random() * from.length)];
  trail.clue = trailClue(trail.marks[trail.right].dir, year, random);
  layOut();
}
// A mark is dug up. Returns 'wrong', 'next' or 'last' (which gives the rope for a bridge).
export function digMark(n) {
  const { land, trail } = trip;
  if (n !== trail.right) return 'wrong';
  trail.at = { x: trail.marks[n].x, y: trail.marks[n].y };
  if (trail.number < land.legs) { nextMarks(); return 'next'; }
  trail.marks = [];
  trail.on = false;
  trip.rope = true;
  for (const b of land.bridges) b.seen = false; // so that walking up to one mends it
  layOut();
  return 'last';
}

export const tripOf = (childId) => (trip && trip.childId === childId ? trip : null);
export const tripRoom = (childId, id) => (trip && trip.childId === childId && trip.room.id === id ? trip.room : null);
export function endTrip() { trip = null; }
// Coins earned go straight in the child's purse.
export function earn(child, coins) {
  if (!trip || !coins) return;
  trip.earned += coins;
  changeDig(child, { coins: digOf(child).coins + coins });
}

// A photo: the best of each animal is kept (the newest, if it is as good). Returns whether it is a new kind,
// whether it has just earned the clue, and the coins it is worth.
export function keepPhoto({ kind, stars, src, fact }) {
  const before = trip.photos[kind];
  if (!before || stars >= before.stars) trip.photos[kind] = { stars, src, fact };
  trip.shots += 1;
  const clue = !trip.clue && !trip.done && trip.shots >= CLUE_PHOTOS;
  if (clue) trip.clue = true;
  return { fresh: !before, clue, coins: Math.max(0, stars - (before ? before.stars : 0)) * TRIP_COINS.star };
}

// The flag goes up beside what was found, and stays for the rest of the trip.
export function plantFlag() {
  trip.done = true;
  const { x, y } = trip.land.goal;
  trip.land.props.push({ name: `${trip.pre}_flag`, x: x + 1, y: y, ox: 6, sort: 4 });
}
