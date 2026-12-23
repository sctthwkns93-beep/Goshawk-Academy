// Family leaderboards for the practice games (Swoop, Pairs and Flight to the Nest) in the Maths,
// English and Science arcades. They read the goes these games have always saved, so goes from before
// the leaderboards (23 Dec 2026) count too. Each subject's game has a board of its own, by activity.
// read(details, extra): a saved go's score. pick: the best go in a list, or null. text: how it is shown.
import { readFinished, thisWeek } from './arcade.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const pickBy = (better) => (goes) => goes.reduce((best, g) => (!best || better(g, best) ? g : best), null);

// Most right answers in the 60 seconds.
export const SWOOP_BOARD = {
  read: (d) => (Number(d.score) > 0 ? { score: Number(d.score) } : null),
  pick: pickBy((a, b) => a.score > b.score),
  text: (g) => `${g.score} right`,
};

// Fewest turns with any pack of cards (always 6 pairs), then the quickest.
export const PAIRS_BOARD = {
  read: (d, { seconds }) => (Number(d.turns) > 0 ? { turns: Number(d.turns), seconds } : null),
  pick: pickBy((a, b) => a.turns < b.turns || (a.turns === b.turns && a.seconds < b.seconds)),
  text: (g) => `${g.turns} turns in ${clock(g.seconds)}`,
};

// Fewest questions to reach the nest, then the quickest.
export const NEST_BOARD = {
  read: (d, { questions }) => (questions > 0 && Number(d.seconds) >= 0 ? { questions, seconds: Number(d.seconds) } : null),
  pick: pickBy((a, b) => a.questions < b.questions || (a.questions === b.questions && a.seconds < b.seconds)),
  text: (g) => `${g.questions} questions in ${clock(g.seconds)}`,
};

// Finished goes of one game (its settings, for example MATHS_SWOOP) for these children.
export const practiceGoes = (game, childIds) => readFinished(game.activity, childIds, game.board.read);

// Is this go the best in the family this week? Only matching the best so far does not count.
export function leadsWeek(game, goes, id) {
  const week = thisWeek(goes);
  const mine = week.find((g) => g.id === id);
  if (!mine) return false;
  const before = game.board.pick(week.filter((g) => g !== mine));
  return !before || game.board.pick([before, mine]) === mine;
}
